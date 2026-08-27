import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreatePurchaseOrderDto } from './dto/create-purchase-order.dto';
import { UpdatePurchaseOrderDto } from './dto/update-purchase-order.dto';
import { generateSequentialNumber } from '../../common/utils/number-generator';

@Injectable()
export class PurchaseOrdersService {
  constructor(private prisma: PrismaService) {}

  async findAll(empresaId: string, search?: string, estado?: string) {
    const where: any = { empresa_id: empresaId };

    if (estado && estado !== 'todas') {
      where.estado = estado;
    }

    if (search) {
      where.OR = [
        { numero_orden: { contains: search, mode: 'insensitive' } },
        { proveedor: { nombre: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const orders = await this.prisma.purchaseOrder.findMany({
      where,
      include: {
        proveedor: { select: { id: true, nombre: true, telefono: true } },
        items: true,
        statusHistory: { orderBy: { fecha: 'desc' }, take: 1 },
      },
      orderBy: { created_at: 'desc' },
    });

    return orders.map(order => ({
      id: order.id,
      orderNumber: order.numero_orden,
      provider: order.proveedor.nombre,
      providerId: order.proveedor.id,
      issueDate: order.fecha_emision,
      deliveryDate: order.fecha_entrega_estimada,
      actualDeliveryDate: order.fecha_entrega_real,
      total: Number(order.total),
      status: this.mapStatus(order.estado),
      notes: order.notas,
      items: order.items.map(item => ({
        id: item.id,
        productId: item.stock_item_id || '',
        productName: item.nombre_producto,
        quantity: item.cantidad,
        unitPrice: Number(item.precio_unitario),
        subtotal: Number(item.subtotal),
      })),
      statusHistory: order.statusHistory.map(sh => ({
        status: this.mapStatus(sh.estado),
        date: sh.fecha,
        notes: sh.notas,
      })),
    }));
  }

  async findOne(id: string, empresaId: string) {
    const order = await this.prisma.purchaseOrder.findFirst({
      where: { id, empresa_id: empresaId },
      include: {
        proveedor: { select: { id: true, nombre: true, telefono: true, email: true } },
        items: true,
        statusHistory: { orderBy: { fecha: 'desc' } },
      },
    });

    if (!order) {
      throw new NotFoundException('Orden de compra no encontrada');
    }

    return {
      id: order.id,
      orderNumber: order.numero_orden,
      provider: order.proveedor.nombre,
      providerId: order.proveedor.id,
      issueDate: order.fecha_emision,
      deliveryDate: order.fecha_entrega_estimada,
      actualDeliveryDate: order.fecha_entrega_real,
      total: Number(order.total),
      subtotal: Number(order.subtotal),
      iva: Number(order.iva),
      status: this.mapStatus(order.estado),
      notes: order.notas,
      motivoCancelacion: order.motivo_cancelacion,
      items: order.items.map(item => ({
        id: item.id,
        productId: item.stock_item_id || '',
        productName: item.nombre_producto,
        quantity: item.cantidad,
        unitPrice: Number(item.precio_unitario),
        subtotal: Number(item.subtotal),
      })),
      statusHistory: order.statusHistory.map(sh => ({
        status: this.mapStatus(sh.estado),
        date: sh.fecha,
        notes: sh.notas,
      })),
    };
  }

  async create(dto: CreatePurchaseOrderDto, empresaId: string) {
    const supplier = await this.prisma.supplier.findUnique({ where: { id: dto.proveedor_id } });
    if (!supplier) {
      throw new NotFoundException('Proveedor no encontrado');
    }

    // Generate order number
    const numero = await generateSequentialNumber(this.prisma, empresaId, 'OC');

    // Calculate totals
    const items = dto.items.map(item => ({
      ...item,
      stock_item_id: item.stock_item_id || null,
      subtotal: item.cantidad * item.precio_unitario,
    }));
    const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
    const iva = subtotal * 0.21;
    const total = subtotal + iva;

    const order = await this.prisma.purchaseOrder.create({
      data: {
        numero_orden: numero,
        proveedor_id: dto.proveedor_id,
        empresa_id: empresaId,
        fecha_entrega_estimada: dto.fecha_entrega_estimada ? new Date(dto.fecha_entrega_estimada) : null,
        subtotal,
        iva,
        total,
        notas: dto.notas || null,
        items: {
          create: items.map(item => ({
            stock_item_id: item.stock_item_id,
            nombre_producto: item.nombre_producto,
            cantidad: item.cantidad,
            precio_unitario: item.precio_unitario,
            subtotal: item.subtotal,
          })),
        },
        statusHistory: {
          create: { estado: 'pendiente', notas: 'Orden creada' },
        },
      },
      include: {
        proveedor: { select: { id: true, nombre: true } },
        items: true,
      },
    });

    return {
      id: order.id,
      orderNumber: order.numero_orden,
      provider: order.proveedor.nombre,
      total: Number(order.total),
      status: 'Pendiente',
    };
  }

  async update(id: string, dto: UpdatePurchaseOrderDto, empresaId: string) {
    const existing = await this.prisma.purchaseOrder.findFirst({
      where: { id, empresa_id: empresaId },
    });

    if (!existing) {
      throw new NotFoundException('Orden de compra no encontrada');
    }

    if (existing.estado === 'recibida' || existing.estado === 'cancelada') {
      throw new BadRequestException('No se puede modificar una orden recibida o cancelada');
    }

    const updateData: any = {};

    if (dto.fecha_entrega_estimada !== undefined) {
      updateData.fecha_entrega_estimada = dto.fecha_entrega_estimada ? new Date(dto.fecha_entrega_estimada) : null;
    }
    if (dto.fecha_entrega_real !== undefined) {
      updateData.fecha_entrega_real = dto.fecha_entrega_real ? new Date(dto.fecha_entrega_real) : null;
    }
    if (dto.notas !== undefined) updateData.notas = dto.notas;
    if (dto.motivo_cancelacion !== undefined) updateData.motivo_cancelacion = dto.motivo_cancelacion;

    // Handle status change
    if (dto.estado && dto.estado !== existing.estado) {
      this.validateStatusTransition(existing.estado, dto.estado);
      updateData.estado = dto.estado;
      if (dto.estado === 'recibida') {
        updateData.fecha_entrega_real = new Date();
      }
    }

    // Handle items update
    if (dto.items) {
      // Delete existing items
      await this.prisma.purchaseOrderItem.deleteMany({ where: { orden_compra_id: id } });

      const items = dto.items.map(item => ({
        stock_item_id: item.stock_item_id || null,
        nombre_producto: item.nombre_producto,
        cantidad: item.cantidad,
        precio_unitario: item.precio_unitario,
        subtotal: item.cantidad * item.precio_unitario,
      }));

      const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
      const iva = subtotal * 0.21;
      const total = subtotal + iva;

      updateData.subtotal = subtotal;
      updateData.iva = iva;
      updateData.total = total;

      await this.prisma.purchaseOrderItem.createMany({
        data: items.map(item => ({ ...item, orden_compra_id: id })),
      });
    }

    const updated = await this.prisma.purchaseOrder.update({
      where: { id },
      data: updateData,
      include: {
        proveedor: { select: { id: true, nombre: true } },
        items: true,
      },
    });

    // Record status change
    if (dto.estado && dto.estado !== existing.estado) {
      await this.prisma.purchaseOrderStatus.create({
        data: {
          orden_compra_id: id,
          estado: dto.estado,
          notas: dto.estado === 'cancelada' ? dto.motivo_cancelacion || 'Orden cancelada' : `Estado cambiado a ${dto.estado}`,
        },
      });
    }

    return {
      id: updated.id,
      orderNumber: updated.numero_orden,
      provider: updated.proveedor.nombre,
      total: Number(updated.total),
      status: this.mapStatus(updated.estado),
    };
  }

  async remove(id: string, empresaId: string) {
    const order = await this.prisma.purchaseOrder.findFirst({
      where: { id, empresa_id: empresaId },
    });

    if (!order) {
      throw new NotFoundException('Orden de compra no encontrada');
    }

    if (order.estado !== 'pendiente') {
      throw new ConflictException('Solo se pueden eliminar ordenes pendientes');
    }

    await this.prisma.purchaseOrder.delete({ where: { id } });
    return { message: 'Orden eliminada correctamente' };
  }

  async getProviders(empresaId: string) {
    return this.prisma.supplier.findMany({
      where: { activo: true },
      select: { id: true, nombre: true, telefono: true },
      orderBy: { nombre: 'asc' },
    });
  }

  async getProducts(search?: string) {
    const where: any = { estado: 'activo' };
    if (search) {
      where.OR = [
        { nombre: { contains: search, mode: 'insensitive' } },
        { codigo: { contains: search, mode: 'insensitive' } },
      ];
    }

    return this.prisma.stockItem.findMany({
      where,
      select: {
        id: true,
        nombre: true,
        codigo: true,
        precio_venta: true,
        costo_unitario: true,
        stock_actual: true,
      },
      orderBy: { nombre: 'asc' },
      take: 50,
    });
  }

  private mapStatus(estado: string): string {
    const map: Record<string, string> = {
      pendiente: 'Pendiente',
      enviada: 'Enviada',
      recibida: 'Recibida',
      cancelada: 'Cancelada',
    };
    return map[estado] || estado;
  }

  private validateStatusTransition(current: string, next: string) {
    const validTransitions: Record<string, string[]> = {
      pendiente: ['enviada', 'cancelada'],
      enviada: ['recibida', 'cancelada'],
      recibida: [],
      cancelada: [],
    };

    if (!validTransitions[current]?.includes(next)) {
      throw new BadRequestException(`No se puede cambiar de "${this.mapStatus(current)}" a "${this.mapStatus(next)}"`);
    }
  }
}
