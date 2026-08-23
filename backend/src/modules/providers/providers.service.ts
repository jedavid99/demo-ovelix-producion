import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateProviderDto } from './dto/create-provider.dto';
import { UpdateProviderDto } from './dto/update-provider.dto';

@Injectable()
export class ProvidersService {
  constructor(private prisma: PrismaService) {}

  async findAll(search?: string) {
    const where: any = {};

    if (search) {
      where.OR = [
        { nombre: { contains: search, mode: 'insensitive' } },
        { contacto: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { ciudad: { contains: search, mode: 'insensitive' } },
      ];
    }

    return this.prisma.supplier.findMany({
      where,
      include: {
        _count: { select: { stockItems: true } },
      },
      orderBy: { nombre: 'asc' },
    });
  }

  async findOne(id: string) {
    const provider = await this.prisma.supplier.findUnique({
      where: { id },
      include: {
        stockItems: {
          select: { id: true, nombre: true, codigo: true, stock_actual: true, precio_venta: true, costo_unitario: true },
          orderBy: { nombre: 'asc' },
        },
      },
    });

    if (!provider) {
      throw new NotFoundException('Proveedor no encontrado');
    }

    return provider;
  }

  async create(dto: CreateProviderDto) {
    const existing = await this.prisma.supplier.findFirst({
      where: { nombre: dto.nombre },
    });

    if (existing) {
      throw new ConflictException('Ya existe un proveedor con este nombre');
    }

    return this.prisma.supplier.create({
      data: {
        nombre: dto.nombre,
        contacto: dto.contacto || null,
        dni: dto.dni || null,
        telefono: dto.telefono || null,
        email: dto.email || null,
        direccion: dto.direccion || null,
        cuit: dto.cuit || null,
        ciudad: dto.ciudad || null,
        provincia: dto.provincia || null,
        codigo_postal: dto.codigo_postal || null,
        tipo_mercancia: dto.tipo_mercancia || null,
        terminos_envio: dto.terminos_envio || null,
        tiempo_entrega: dto.tiempo_entrega || null,
        formas_pago: dto.formas_pago || null,
        notas: dto.notas || null,
      },
    });
  }

  async update(id: string, dto: UpdateProviderDto) {
    const provider = await this.prisma.supplier.findUnique({ where: { id } });

    if (!provider) {
      throw new NotFoundException('Proveedor no encontrado');
    }

    if (dto.nombre && dto.nombre !== provider.nombre) {
      const existing = await this.prisma.supplier.findFirst({
        where: { nombre: dto.nombre, id: { not: id } },
      });
      if (existing) {
        throw new ConflictException('Ya existe un proveedor con este nombre');
      }
    }

    return this.prisma.supplier.update({
      where: { id },
      data: {
        ...(dto.nombre !== undefined && { nombre: dto.nombre }),
        ...(dto.contacto !== undefined && { contacto: dto.contacto }),
        ...(dto.dni !== undefined && { dni: dto.dni }),
        ...(dto.telefono !== undefined && { telefono: dto.telefono }),
        ...(dto.email !== undefined && { email: dto.email }),
        ...(dto.direccion !== undefined && { direccion: dto.direccion }),
        ...(dto.cuit !== undefined && { cuit: dto.cuit }),
        ...(dto.ciudad !== undefined && { ciudad: dto.ciudad }),
        ...(dto.provincia !== undefined && { provincia: dto.provincia }),
        ...(dto.codigo_postal !== undefined && { codigo_postal: dto.codigo_postal }),
        ...(dto.tipo_mercancia !== undefined && { tipo_mercancia: dto.tipo_mercancia }),
        ...(dto.terminos_envio !== undefined && { terminos_envio: dto.terminos_envio }),
        ...(dto.tiempo_entrega !== undefined && { tiempo_entrega: dto.tiempo_entrega }),
        ...(dto.formas_pago !== undefined && { formas_pago: dto.formas_pago }),
        ...(dto.notas !== undefined && { notas: dto.notas }),
        ...(dto.activo !== undefined && { activo: dto.activo }),
      },
    });
  }

  async remove(id: string) {
    const provider = await this.prisma.supplier.findUnique({
      where: { id },
      include: { _count: { select: { stockItems: true } } },
    });

    if (!provider) {
      throw new NotFoundException('Proveedor no encontrado');
    }

    if (provider._count.stockItems > 0) {
      throw new ConflictException(
        `No se puede eliminar: ${provider._count.stockItems} items de stock asociados`
      );
    }

    await this.prisma.supplier.delete({ where: { id } });
    return { message: 'Proveedor eliminado correctamente' };
  }
}
