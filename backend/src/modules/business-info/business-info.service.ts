import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { UpdateBusinessInfoDto } from './dto/update-business-info.dto';

@Injectable()
export class BusinessInfoService {
  private readonly cache = new Map<string, { data: any; expiresAt: number }>();
  private static readonly CACHE_TTL_MS = 60_000;
  private readonly logoDataUrlCache = new Map<string, { dataUrl: string; expiresAt: number }>();
  private static readonly LOGO_TTL_MS = 5 * 60_000;

  constructor(private prisma: PrismaService) {}

  async get(currentUser: any) {
    const empresaId = currentUser.empresa_id;

    const cached = this.cache.get(empresaId);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.data;
    }

    const businessInfo = await (this.prisma as any).businessInfo.findUnique({
      where: { empresa_id: empresaId },
    });

    let result: any;
    if (!businessInfo) {
      result = await this.createDefault(currentUser);
    } else {
      result = businessInfo;
    }

    // Fetch pdf_config via raw SQL (Prisma client may not know the field yet)
    try {
      const rows = await this.prisma.$queryRawUnsafe(
        'SELECT "pdf_config" FROM "BusinessInfo" WHERE "empresa_id" = $1',
        empresaId,
      );
      if (rows && (rows as any[]).length > 0) {
        result = { ...result, pdf_config: (rows as any[])[0].pdf_config };
      }
    } catch {}

    // Fetch cuit from BusinessInfo via raw SQL
    try {
      await this.prisma.$executeRawUnsafe(
        'ALTER TABLE "BusinessInfo" ADD COLUMN IF NOT EXISTS "cuit" TEXT',
      );
      const cuitRows = await this.prisma.$queryRawUnsafe(
        'SELECT "cuit" FROM "BusinessInfo" WHERE "empresa_id" = $1',
        empresaId,
      );
      if (cuitRows && (cuitRows as any[]).length > 0 && (cuitRows as any[])[0].cuit) {
        result = { ...result, cuit: (cuitRows as any[])[0].cuit };
      }
    } catch {}

    // Pre-fetch logo as dataUrl to make PDF instant (cached 5min)
    const logoUrl: string | undefined = result?.pdf_config?.companyLogo || result?.logo_url;
    if (logoUrl && typeof logoUrl === 'string' && logoUrl.startsWith('http')) {
      const cachedLogo = this.logoDataUrlCache.get(logoUrl);
      if (cachedLogo && cachedLogo.expiresAt > Date.now()) {
        result = { ...result, logoDataUrl: cachedLogo.dataUrl };
      } else {
        try {
          const controller = new AbortController();
          const t = setTimeout(() => controller.abort(), 2500);
          const resp = await fetch(logoUrl, { signal: controller.signal } as any);
          clearTimeout(t);
          if (resp.ok) {
            const buf = Buffer.from(await resp.arrayBuffer());
            const ct = resp.headers.get('content-type') || 'image/png';
            const dataUrl = `data:${ct};base64,${buf.toString('base64')}`;
            this.logoDataUrlCache.set(logoUrl, { dataUrl, expiresAt: Date.now() + BusinessInfoService.LOGO_TTL_MS });
            result = { ...result, logoDataUrl: dataUrl };
          }
        } catch {}
      }
    } else if (logoUrl && logoUrl.startsWith('data:image')) {
      result = { ...result, logoDataUrl: logoUrl };
    }

    this.cache.set(empresaId, { data: result, expiresAt: Date.now() + BusinessInfoService.CACHE_TTL_MS });
    return result;
  }

  async update(data: UpdateBusinessInfoDto, currentUser: any) {
    const validatedData = data;
    const { pdf_config, cuit: cuitFromBody, ...restData } = validatedData as any;

    const businessInfo = await (this.prisma as any).businessInfo.findUnique({
      where: { empresa_id: currentUser.empresa_id },
    });

    let result: any;

    if (!businessInfo) {
      result = await this.createDefault(currentUser, validatedData);
    } else {
      result = await (this.prisma as any).businessInfo.update({
        where: { empresa_id: currentUser.empresa_id },
        data: {
          ...restData,
          fecha_actualizacion: new Date(),
        },
      });
    }

    // Handle cuit as top-level field (from Business Profile form)
    if (cuitFromBody !== undefined) {
      try {
        await this.prisma.$executeRawUnsafe(
          'ALTER TABLE "BusinessInfo" ADD COLUMN IF NOT EXISTS "cuit" TEXT',
        );
        await this.prisma.$executeRawUnsafe(
          'UPDATE "BusinessInfo" SET "cuit" = $1 WHERE "empresa_id" = $2',
          cuitFromBody,
          currentUser.empresa_id,
        );
      } catch {}
    }

    // Handle pdf_config via raw SQL (Prisma client may not know the field yet)
    if (pdf_config !== undefined) {
      // Also save cuit as a separate column for easy access
      if (pdf_config.companyCuit) {
        try {
          await this.prisma.$executeRawUnsafe(
            'ALTER TABLE "BusinessInfo" ADD COLUMN IF NOT EXISTS "cuit" TEXT',
          );
          await this.prisma.$executeRawUnsafe(
            'UPDATE "BusinessInfo" SET "cuit" = $1 WHERE "empresa_id" = $2',
            pdf_config.companyCuit,
            currentUser.empresa_id,
          );
        } catch {}
      }

      await this.prisma.$executeRawUnsafe(
        'UPDATE "BusinessInfo" SET "pdf_config" = $1::jsonb WHERE "empresa_id" = $2',
        JSON.stringify(pdf_config),
        currentUser.empresa_id,
      );
      // Re-fetch to include pdf_config via raw SQL
      result = await (this.prisma as any).businessInfo.findUnique({
        where: { empresa_id: currentUser.empresa_id },
      });
      try {
        const rows = await this.prisma.$queryRawUnsafe(
          'SELECT "pdf_config" FROM "BusinessInfo" WHERE "empresa_id" = $1',
          currentUser.empresa_id,
        );
        if (rows && (rows as any[]).length > 0) {
          result = { ...result, pdf_config: (rows as any[])[0].pdf_config };
        }
      } catch {}
    }

    this.cache.set(currentUser.empresa_id, { data: result, expiresAt: Date.now() + BusinessInfoService.CACHE_TTL_MS });
    // logo cambió → invalida caché de dataUrl
    this.logoDataUrlCache.clear();
    return result;
  }

  async updateLogo(logoUrl: string, currentUser: any) {
    const businessInfo = await this.get(currentUser);

    const updatedInfo = await (this.prisma as any).businessInfo.update({
      where: { empresa_id: currentUser.empresa_id },
      data: {
        logo_url: logoUrl,
        fecha_actualizacion: new Date(),
      },
    });

    this.cache.set(currentUser.empresa_id, { data: updatedInfo, expiresAt: Date.now() + BusinessInfoService.CACHE_TTL_MS });
    this.logoDataUrlCache.clear();
    return updatedInfo;
  }

  private async createDefault(currentUser: any, data?: UpdateBusinessInfoDto) {
    const company = await (this.prisma as any).company.findUnique({
      where: { id: currentUser.empresa_id },
    });

    if (!company) {
      throw new NotFoundException('Empresa no encontrada');
    }

    const businessInfo = await (this.prisma as any).businessInfo.create({
      data: {
        empresa_id: currentUser.empresa_id,
        nombre_negocio: data?.nombre_negocio || company.razon_social,
        propietario_nombre: data?.propietario_nombre || '',
        telefono: data?.telefono || company.telefono || '',
        email: data?.email || company.email || '',
        direccion: data?.direccion || company.direccion || '',
        ciudad: data?.ciudad || company.ciudad || '',
        provincia: data?.provincia || company.provincia || '',
        codigo_postal: data?.codigo_postal || company.codigo_postal || '',
        sitio_web: data?.sitio_web || '',
        logo_url: data?.logo_url || '',
        descripcion: data?.descripcion || '',
        horarios: data?.horarios || {},
        moneda: data?.moneda || 'ARS',
        formato_fecha: data?.formato_fecha || 'DD/MM/YYYY',
        zona_horaria: data?.zona_horaria || 'America/Argentina/Buenos_Aires',
      },
    });

    return businessInfo;
  }
}
