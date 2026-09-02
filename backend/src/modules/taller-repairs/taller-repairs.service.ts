import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateTallerRepairDto } from './dto/create-taller-repair.dto';
import { UpdateTallerRepairDto } from './dto/update-taller-repair.dto';
import { generateSequentialNumber } from '../../common/utils/number-generator';

@Injectable()
export class TallerRepairsService {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateTallerRepairDto, empresaId: string) {
    // Verify taller exists and belongs to the company
    const taller = await this.prisma.supplier.findFirst({
      where: { id: data.taller_id, activo: true },
    });

    if (!taller) {
      throw new NotFoundException('Taller no encontrado o inactivo');
    }

    // Parse fecha_ingreso or use current date
    const fechaIngreso = data.fecha_ingreso ? new Date(data.fecha_ingreso) : new Date();

    // Auto-generate order number if not provided
    const numeroReparacion = data.numero_reparacion || await generateSequentialNumber(this.prisma, empresaId, 'TLEX');

    return this.prisma.tallerRepair.create({
      data: {
        empresa_id: empresaId,
        taller_id: data.taller_id,
        numero_reparacion: numeroReparacion,
        cliente_nombre: data.cliente_nombre,
        cliente_telefono: data.cliente_telefono,
        cliente_dni: data.cliente_dni,
        dispositivo: data.dispositivo,
        marca: data.marca,
        modelo: data.modelo,
        problema_reportado: data.problema_reportado,
        estado: data.estado as any,
        prioridad: data.prioridad,
        pagado: data.pagado ?? false,
        precio: data.precio ?? 0,
        descuento: data.descuento ?? 0,
        tiene_garantia: data.tiene_garantia ?? false,
        garantia_meses: data.garantia_meses,
        fecha_ingreso: fechaIngreso,
        fecha_estimada: data.fecha_estimada ? new Date(data.fecha_estimada) : null,
        notas: data.notas,
      },
      include: {
        taller: true,
      },
    });
  }

  async findAll(empresaId: string, tallerId?: string) {
    const where: any = { empresa_id: empresaId };
    
    if (tallerId) {
      where.taller_id = tallerId;
    }

    return this.prisma.tallerRepair.findMany({
      where,
      include: {
        taller: true,
      },
      orderBy: { created_at: 'desc' },
    });
  }

  async findOne(id: string, empresaId: string) {
    const repair = await this.prisma.tallerRepair.findFirst({
      where: { id, empresa_id: empresaId },
      include: {
        taller: true,
      },
    });

    if (!repair) {
      throw new NotFoundException('Reparación de taller no encontrada');
    }

    return repair;
  }

  async update(id: string, data: UpdateTallerRepairDto, empresaId: string) {
    const repair = await this.findOne(id, empresaId);

    const updateData: any = {};
    
    if (data.numero_reparacion !== undefined) updateData.numero_reparacion = data.numero_reparacion;
    if (data.cliente_nombre !== undefined) updateData.cliente_nombre = data.cliente_nombre;
    if (data.cliente_telefono !== undefined) updateData.cliente_telefono = data.cliente_telefono;
    if (data.cliente_dni !== undefined) updateData.cliente_dni = data.cliente_dni;
    if (data.dispositivo !== undefined) updateData.dispositivo = data.dispositivo;
    if (data.marca !== undefined) updateData.marca = data.marca;
    if (data.modelo !== undefined) updateData.modelo = data.modelo;
    if (data.problema_reportado !== undefined) updateData.problema_reportado = data.problema_reportado;
    if (data.estado !== undefined) updateData.estado = data.estado;
    if (data.prioridad !== undefined) updateData.prioridad = data.prioridad;
    if (data.pagado !== undefined) updateData.pagado = data.pagado;
    if (data.precio !== undefined) updateData.precio = data.precio;
    if (data.descuento !== undefined) updateData.descuento = data.descuento;
    if (data.tiene_garantia !== undefined) updateData.tiene_garantia = data.tiene_garantia;
    if (data.garantia_meses !== undefined) updateData.garantia_meses = data.garantia_meses;
    if (data.fecha_estimada !== undefined) updateData.fecha_estimada = data.fecha_estimada ? new Date(data.fecha_estimada) : null;
    if (data.notas !== undefined) updateData.notas = data.notas;

    return this.prisma.tallerRepair.update({
      where: { id },
      data: updateData,
      include: {
        taller: true,
      },
    });
  }

  async remove(id: string, empresaId: string) {
    await this.findOne(id, empresaId);

    return this.prisma.tallerRepair.delete({
      where: { id },
    });
  }

  async togglePago(id: string, empresaId: string) {
    const repair = await this.findOne(id, empresaId);

    return this.prisma.tallerRepair.update({
      where: { id },
      data: { pagado: !repair.pagado },
      include: {
        taller: true,
      },
    });
  }
}
