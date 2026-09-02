import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateRepairDto } from './dto/create-repair.dto';
import { UpdateRepairDto } from './dto/update-repair.dto';
import { AddPartDto } from './dto/add-part.dto';
import { generateSequentialNumber } from '../../common/utils/number-generator';
import { UpdateStatusDto } from './dto/update-status.dto';
import { GenerateConfigPdfDto } from './dto/generate-config-pdf.dto';
import { Prisma } from '@prisma/client';
import PDFDocument from 'pdfkit';
import { EstadoReparacion } from './enums/estado-reparacion.enum';
import { normalizeWarranty } from '../tenant-pages/tenant-pages.service';

@Injectable()
export class RepairsService {
  constructor(private prisma: PrismaService) {}

  private readonly ESTADO_ORDEN: Record<string, number> = {
    [EstadoReparacion.INGRESADO]: 1,
    [EstadoReparacion.EN_COLA_DIAGNOSTICO]: 2,
    [EstadoReparacion.EN_DIAGNOSTICO]: 3,
    [EstadoReparacion.PRESUPUESTADO_ESPERANDO_OK]: 4,
    [EstadoReparacion.PRESUPUESTO_RECHAZADO]: 5,
    [EstadoReparacion.RESPALDO_DE_DATOS]: 6,
    [EstadoReparacion.EN_REPARACION]: 7,
    [EstadoReparacion.ESPERANDO_REPUESTO_LOCAL]: 8,
    [EstadoReparacion.ESPERANDO_REPUESTO_IMPORTACION]: 9,
    [EstadoReparacion.EN_PRUEBAS_CONTROL_CALIDAD]: 10,
    [EstadoReparacion.REPARADO_PENDIENTE_PAGO]: 11,
    [EstadoReparacion.LISTO_PARA_RETIRAR]: 12,
    [EstadoReparacion.ENTREGADO_AL_CLIENTE]: 13,
    [EstadoReparacion.IRREPARABLE_PARA_RETIRAR]: 14,
    [EstadoReparacion.IRREPARABLE_ENTREGADO]: 15,
    [EstadoReparacion.EN_GARANTIA_REINGRESO]: 16,
    [EstadoReparacion.GARANTIA_DIAGNOSTICO]: 17,
    [EstadoReparacion.GARANTIA_PRESUPUESTO]: 18,
    [EstadoReparacion.GARANTIA_REPARACION]: 19,
    [EstadoReparacion.GARANTIA_ESPERA_REPUESTO]: 20,
    [EstadoReparacion.GARANTIA_PRUEBAS]: 21,
    [EstadoReparacion.GARANTIA_PENDIENTE_PAGO]: 22,
    [EstadoReparacion.GARANTIA_LISTO_PARA_RETIRAR]: 23,
    [EstadoReparacion.GARANTIA_ENTREGADO]: 24,
    [EstadoReparacion.GARANTIA_IRREPARABLE]: 25,
    [EstadoReparacion.ABANDONADO_POR_CLIENTE]: 26,
    [EstadoReparacion.CANCELADO_POR_CLIENTE]: 27,
  };

  private readonly ESTADOS_FINALES = new Set<string>([
    EstadoReparacion.IRREPARABLE_ENTREGADO,
    EstadoReparacion.GARANTIA_IRREPARABLE,
    EstadoReparacion.ABANDONADO_POR_CLIENTE,
    EstadoReparacion.CANCELADO_POR_CLIENTE,
  ]);

  private readonly GARANTIA_STATES = new Set<string>([
    EstadoReparacion.EN_GARANTIA_REINGRESO,
    EstadoReparacion.GARANTIA_DIAGNOSTICO,
    EstadoReparacion.GARANTIA_PRESUPUESTO,
    EstadoReparacion.GARANTIA_REPARACION,
    EstadoReparacion.GARANTIA_ESPERA_REPUESTO,
    EstadoReparacion.GARANTIA_PRUEBAS,
    EstadoReparacion.GARANTIA_PENDIENTE_PAGO,
    EstadoReparacion.GARANTIA_LISTO_PARA_RETIRAR,
    EstadoReparacion.GARANTIA_ENTREGADO,
    EstadoReparacion.GARANTIA_IRREPARABLE,
  ]);

  async findAll(currentUser: any, page: number = 1, limit: number = 10, filters?: any) {
    const where: any = {
      ...(currentUser.empresa_id && { empresa_id: currentUser.empresa_id }),
    };

    // Filtrar por rol
    if (currentUser.rol === 'TECNICO') {
      where.tecnico_asignado_id = currentUser.id;
    }

    // Filtros adicionales
    if (filters?.estado) {
      where.estado = filters.estado;
    }
    if (filters?.cliente_id) {
      where.cliente_id = filters.cliente_id;
    }
    if (filters?.tecnico_id) {
      where.tecnico_asignado_id = filters.tecnico_id;
    }
    if (filters?.fecha_desde) {
      where.fecha_ingreso = { gte: new Date(filters.fecha_desde) };
    }
    if (filters?.fecha_hasta) {
      where.fecha_ingreso = { ...where.fecha_ingreso, lte: new Date(filters.fecha_hasta) };
    }

    const [repairs, total] = await Promise.all([
      this.prisma.repair.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { fecha_ingreso: 'desc' },
        include: {
          cliente: {
            select: {
              id: true,
              nombre_completo: true,
              dni: true,
              telefono: true,
            },
          },
        },
      }),
      this.prisma.repair.count({ where }),
    ]);

    return {
      data: repairs,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string, currentUser: any) {
    const repair = await this.prisma.repair.findUnique({
      where: { id },
      include: {
        cliente: {
          select: {
            id: true,
            nombre_completo: true,
            dni: true,
            telefono: true,
          },
        },
      },
    });

    if (!repair) {
      throw new NotFoundException('Reparación no encontrada');
    }

    // Validar permisos
    // Desarrolladores pueden ver cualquier reparación
    if (currentUser.rol !== 'DESARROLLADOR') {
      if (!currentUser.empresa_id || repair.empresa_id !== currentUser.empresa_id) {
        throw new ForbiddenException('No tienes permiso para ver esta reparación');
      }
    }

    if (currentUser.rol === 'TECNICO' && repair.tecnico_asignado_id !== currentUser.id) {
      throw new ForbiddenException('No tienes permiso para ver esta reparación');
    }

    return repair;
  }

  async create(data: CreateRepairDto, currentUser: any) {
    const validatedData = data;

    // Para desarrolladores, usar la empresa_id proporcionada en el request o permitir null
    let empresaId = currentUser.empresa_id;
    
    // Si es desarrollador y no tiene empresa_id, permitir que se especifique en el request
    if (currentUser.rol === 'DESARROLLADOR' && !empresaId && validatedData.empresa_id) {
      empresaId = validatedData.empresa_id;
    }

    if (!empresaId) {
      throw new ForbiddenException('Se requiere una empresa para crear una reparación');
    }

    // Verificar que el cliente existe y pertenece a la empresa
    const client = await this.prisma.client.findUnique({
      where: { id: validatedData.cliente_id },
    });

    if (!client) {
      throw new NotFoundException('Cliente no encontrado');
    }

    if (currentUser.rol !== 'DESARROLLADOR' && client.empresa_id !== currentUser.empresa_id) {
      throw new ForbiddenException('El cliente no pertenece a tu empresa');
    }

    // Generar número de reparación
    const numeroReparacion = await generateSequentialNumber(this.prisma, empresaId, 'REP');

    // Convertir fecha_estimada_entrega a DateTime si es solo fecha
    let fechaEstimadaEntrega = validatedData.fecha_estimada_entrega;
    if (fechaEstimadaEntrega && !fechaEstimadaEntrega.includes('T')) {
      fechaEstimadaEntrega = `${fechaEstimadaEntrega}T00:00:00.000Z`;
    }

    // Excluir campos que no deben ir directo a Prisma
    const { fecha_estimada_entrega, empresa_id: _, ...repairData } = validatedData;

    // Convertir valores numéricos a Decimal
    const decimalFields = ['costo_estimado', 'total_reparacion', 'abono'];
    const processedRepairData = { ...repairData };
    decimalFields.forEach(field => {
      if (processedRepairData[field] !== undefined) {
        processedRepairData[field] = new Prisma.Decimal(processedRepairData[field]);
      }
    });

    // Asegurar que los arrays de seguridad sean válidos
    if (processedRepairData.patron_puntos && !Array.isArray(processedRepairData.patron_puntos)) {
      processedRepairData.patron_puntos = [];
    }
    if (processedRepairData.secuencia_patron && !Array.isArray(processedRepairData.secuencia_patron)) {
      processedRepairData.secuencia_patron = [];
    }

    // Calcular garantía
    if (processedRepairData.tiene_garantia) {
      // Validaciones
      if (!processedRepairData.garantia_duracion || processedRepairData.garantia_duracion <= 0) {
        throw new BadRequestException('La duración de la garantía debe ser mayor a 0');
      }
      if (!processedRepairData.garantia_unidad || !['DIAS', 'MESES'].includes(processedRepairData.garantia_unidad)) {
        throw new BadRequestException('La unidad de garantía debe ser DIAS o MESES');
      }

      // Calcular fecha inicio (usar fecha_entrega o fecha actual)
      let fechaInicio: Date;
      if (!processedRepairData.fecha_inicio_garantia) {
        fechaInicio = new Date();
      } else {
        fechaInicio = new Date(processedRepairData.fecha_inicio_garantia);
      }

      // Calcular fecha fin
      const fechaFin = new Date(fechaInicio);
      if (processedRepairData.garantia_unidad === 'DIAS') {
        fechaFin.setDate(fechaFin.getDate() + processedRepairData.garantia_duracion);
      } else {
        fechaFin.setMonth(fechaFin.getMonth() + processedRepairData.garantia_duracion);
      }

      processedRepairData.fecha_inicio_garantia = fechaInicio.toISOString();
      processedRepairData.fecha_fin_garantia = fechaFin.toISOString();
    } else {
      // Limpiar campos de garantía si no tiene garantía
      processedRepairData.garantia_duracion = null;
      processedRepairData.garantia_unidad = null;
      processedRepairData.fecha_inicio_garantia = null;
      processedRepairData.fecha_fin_garantia = null;
    }

    // Crear reparación + historial inicial en una transacción
    const repair = await this.prisma.$transaction(async (tx) => {
      const newRepair = await tx.repair.create({
        data: {
          ...processedRepairData,
          accesorios_incluidos: processedRepairData.accesorios_incluidos ?? [],
          patron_puntos: (processedRepairData as any).patron_puntos ?? [],
          secuencia_patron: (processedRepairData as any).secuencia_patron ?? [],
          fotos_antes: (processedRepairData as any).fotos_antes ?? [],
          fotos_despues: (processedRepairData as any).fotos_despues ?? [],
          numero_reparacion: numeroReparacion,
          empresa_id: empresaId,
          fecha_ingreso: new Date(),
          hora_ingreso: new Date().toTimeString().slice(0, 5),
          fecha_estimada_entrega: fechaEstimadaEntrega ? new Date(fechaEstimadaEntrega) : null,
          forma_pago: validatedData.forma_pago || null,
        } as any,
      });

      // Registrar el estado inicial en el historial
      await tx.repairStateHistory.create({
        data: {
          repair_id: newRepair.id,
          estado: newRepair.estado,
          usuario_id: currentUser.id || null,
          nota: 'Reparación creada',
        },
      });

      return newRepair;
    });

    return repair;
  }

  async update(id: string, data: UpdateRepairDto, currentUser: any) {
    const validatedData = data;

    const repair = await this.prisma.repair.findUnique({
      where: { id },
    });

    if (!repair) {
      throw new NotFoundException('Reparación no encontrada');
    }

    // Validar permisos
    if (currentUser.rol !== 'DESARROLLADOR' && repair.empresa_id !== currentUser.empresa_id) {
      throw new ForbiddenException('No tienes permiso para editar esta reparación');
    }

    // Una vez marcada como pagada, el estado de pago no se puede revertir
    if (repair.pagado && validatedData.pagado === false) {
      throw new BadRequestException('No se puede modificar el estado de pago de una reparación ya pagada');
    }

    // Si se asigna un técnico, verificar que exista y pertenezca a la empresa
    if (validatedData.tecnico_asignado_id) {
      const technician = await this.prisma.user.findUnique({
        where: { id: validatedData.tecnico_asignado_id },
      });

      if (!technician) {
        throw new BadRequestException('El usuario no es un técnico válido');
      }

      if (currentUser.rol !== 'DESARROLLADOR' && technician.empresa_id !== currentUser.empresa_id) {
        throw new ForbiddenException('El técnico no pertenece a tu empresa');
      }
    }

    // Calcular garantía si se actualiza
    if (validatedData.tiene_garantia !== undefined) {
      if (validatedData.tiene_garantia) {
        // Validaciones
        if (!validatedData.garantia_duracion || validatedData.garantia_duracion <= 0) {
          throw new BadRequestException('La duración de la garantía debe ser mayor a 0');
        }
        if (!validatedData.garantia_unidad || !['DIAS', 'MESES'].includes(validatedData.garantia_unidad)) {
          throw new BadRequestException('La unidad de garantía debe ser DIAS o MESES');
        }

        // Calcular fecha inicio
        let fechaInicio: Date;
        if (!validatedData.fecha_inicio_garantia) {
          fechaInicio = (repair as any).fecha_entrega || new Date();
        } else {
          fechaInicio = new Date(validatedData.fecha_inicio_garantia);
        }

        // Calcular fecha fin
        const fechaFin = new Date(fechaInicio);
        if (validatedData.garantia_unidad === 'DIAS') {
          fechaFin.setDate(fechaFin.getDate() + validatedData.garantia_duracion);
        } else {
          fechaFin.setMonth(fechaFin.getMonth() + validatedData.garantia_duracion);
        }

        validatedData.fecha_inicio_garantia = fechaInicio.toISOString();
        validatedData.fecha_fin_garantia = fechaFin.toISOString();
      } else {
        // Limpiar campos de garantía si se desactiva
        validatedData.garantia_duracion = null;
        validatedData.garantia_unidad = null;
        validatedData.fecha_inicio_garantia = null;
        validatedData.fecha_fin_garantia = null;
      }
    } else if (validatedData.fecha_entrega && (repair as any).tiene_garantia) {
      // Recalcular garantía si cambia la fecha de entrega y tiene garantía
      const fechaInicio = new Date(validatedData.fecha_entrega);
      const fechaFin = new Date(fechaInicio);
      if ((repair as any).garantia_unidad === 'DIAS') {
        fechaFin.setDate(fechaFin.getDate() + ((repair as any).garantia_duracion || 0));
      } else {
        fechaFin.setMonth(fechaFin.getMonth() + ((repair as any).garantia_duracion || 0));
      }
      validatedData.fecha_inicio_garantia = fechaInicio.toISOString();
      validatedData.fecha_fin_garantia = fechaFin.toISOString();
    }

    const updatedRepair = await this.prisma.repair.update({
      where: { id },
      data: validatedData,
    });

    return updatedRepair;
  }

  async delete(id: string, currentUser: any) {
    const repair = await this.prisma.repair.findUnique({
      where: { id },
    });

    if (!repair) {
      throw new NotFoundException('Reparación no encontrada');
    }

    // Validar permisos
    if (currentUser.rol !== 'DESARROLLADOR' && repair.empresa_id !== currentUser.empresa_id) {
      throw new ForbiddenException('No tienes permiso para eliminar esta reparación');
    }

    // Solo se puede eliminar si está en estado INGRESADO o EN_COLA_DIAGNOSTICO
    if (repair.estado !== EstadoReparacion.INGRESADO && repair.estado !== EstadoReparacion.EN_COLA_DIAGNOSTICO) {
      throw new ForbiddenException('Solo se pueden eliminar reparaciones en estado INGRESADO o EN_COLA_DIAGNOSTICO');
    }

    await this.prisma.repair.delete({
      where: { id },
    });

    return { message: 'Reparación eliminada exitosamente' };
  }

  async updateStatus(id: string, dto: UpdateStatusDto, usuario: any) {
    const { estado: nuevoEstado, nota } = dto;

    // 1. Obtener la reparación actual
    const repair = await this.prisma.repair.findUnique({ where: { id } });
    if (!repair) {
      throw new NotFoundException('Reparación no encontrada');
    }

    // Validar permisos (empresa)
    if (usuario.rol !== 'DESARROLLADOR' && repair.empresa_id !== usuario.empresa_id) {
      throw new ForbiddenException('No tienes permiso para modificar esta reparación');
    }

    const estadoActual = repair.estado;

    // 2. Validar transición: no se puede cambiar desde un estado final
    if (this.ESTADOS_FINALES.has(estadoActual)) {
      throw new BadRequestException('Este estado es final y no puede modificarse.');
    }

    // 3. Validar que el nuevo estado tenga un orden mayor al actual (solo se avanza, no se retrocede)
    const ordenActual = this.ESTADO_ORDEN[estadoActual] || 0;
    const ordenNuevo = this.ESTADO_ORDEN[nuevoEstado] || 0;
    if (ordenNuevo <= ordenActual) {
      throw new BadRequestException(
        `No se puede volver al estado "${nuevoEstado}". Solo se permiten estados posteriores.`
      );
    }

    // 3. Preparar datos de actualización
    const updateData: any = { estado: nuevoEstado };

    // Si el nuevo estado es "entregado" o similar, registrar fecha de entrega y marcar como pagado
    const ESTADOS_ENTREGA = [
      EstadoReparacion.ENTREGADO_AL_CLIENTE,
      EstadoReparacion.IRREPARABLE_ENTREGADO,
      EstadoReparacion.GARANTIA_ENTREGADO,
    ];
    if (ESTADOS_ENTREGA.includes(nuevoEstado)) {
      updateData.fecha_entrega = new Date();
      updateData.pagado = true;
    }

    // Al entregar un equipo que no tiene garantía, activar la garantía configurada por la empresa
    // NOTA: IRREPARABLE_ENTREGADO NO activa garantía (el equipo no fue reparado)
    const ESTADOS_GARANTIA = [
      EstadoReparacion.ENTREGADO_AL_CLIENTE,
      EstadoReparacion.GARANTIA_ENTREGADO,
    ];
    if (ESTADOS_GARANTIA.includes(nuevoEstado) && !repair.tiene_garantia) {
      const tenantPage = await this.prisma.tenantPage.findUnique({
        where: { empresa_id: repair.empresa_id },
        select: { config: true },
      });
      const warranty = normalizeWarranty((tenantPage?.config as any)?.warranty);
      if (warranty.enabled && warranty.duration > 0) {
        const fechaInicio = new Date(updateData.fecha_entrega);
        const fechaFin = new Date(fechaInicio);
        if (warranty.unit === 'DIAS') {
          fechaFin.setDate(fechaFin.getDate() + warranty.duration);
        } else {
          fechaFin.setMonth(fechaFin.getMonth() + warranty.duration);
        }
        updateData.tiene_garantia = true;
        updateData.garantia_duracion = warranty.duration;
        updateData.garantia_unidad = warranty.unit;
        updateData.garantia_meses = warranty.unit === 'MESES' ? warranty.duration : null;
        updateData.fecha_inicio_garantia = fechaInicio;
        updateData.fecha_fin_garantia = fechaFin;
      }
    }

    // 4. Actualizar la reparación + crear historial en una transacción
    return this.prisma.$transaction(async (tx) => {
      const updatedRepair = await tx.repair.update({
        where: { id },
        data: updateData,
      });

      await tx.repairStateHistory.create({
        data: {
          repair_id: id,
          estado: nuevoEstado,
          usuario_id: usuario?.id || null,
          nota: nota || null,
        },
      });

      return updatedRepair;
    });
  }

  async getHistory(id: string, currentUser: any) {
    const repair = await this.prisma.repair.findFirst({
      where: { id, ...(currentUser.rol !== 'DESARROLLADOR' ? { empresa_id: currentUser.empresa_id } : {}) },
      select: { id: true },
    });
    if (!repair) throw new NotFoundException('Reparación no encontrada');

    const history = await this.prisma.$queryRawUnsafe(
      'SELECT rh."id", rh."repair_id", rh."estado", rh."usuario_id", rh."nota", rh."created_at" AS "createdAt", u."nombre", u."email", u."dni", u."telefono" FROM "repair_state_history" rh LEFT JOIN "User" u ON rh."usuario_id" = u."id" WHERE rh."repair_id" = $1 ORDER BY rh."created_at" ASC',
      id,
    );

    return history;
  }

  async getPermittedStates(id: string, currentUser: any) {
    const repair = await this.prisma.repair.findFirst({
      where: { id, ...(currentUser.rol !== 'DESARROLLADOR' ? { empresa_id: currentUser.empresa_id } : {}) },
    });
    if (!repair) throw new NotFoundException('Reparación no encontrada');

    if (this.ESTADOS_FINALES.has(repair.estado)) {
      return { permitted: [] };
    }

    const ordenActual = this.ESTADO_ORDEN[repair.estado] || 0;
    const esGarantiaActual = this.GARANTIA_STATES.has(repair.estado);
    const tieneGarantia = repair.tiene_garantia;

    let permitted: EstadoReparacion[];

    // Un equipo con garantía solo entra al flujo de garantía si YA fue entregado anteriormente
    // (fecha_entrega indica que pasó por el flujo normal al menos una vez)
    const fueEntregadoAnteriormente = repair.fecha_entrega !== null;
    const esReingresoGarantia = tieneGarantia && fueEntregadoAnteriormente && !esGarantiaActual;

    if (esReingresoGarantia) {
      // Repair was delivered before with warranty → re-enter warranty flow
      permitted = [EstadoReparacion.EN_GARANTIA_REINGRESO];
    } else if (esGarantiaActual) {
      // Already in warranty flow → only allow higher warranty states
      permitted = (Object.entries(this.ESTADO_ORDEN) as [string, number][])
        .filter(([key, orden]) => orden > ordenActual && this.GARANTIA_STATES.has(key) && !this.ESTADOS_FINALES.has(key))
        .map(([key]) => key as EstadoReparacion);
    } else {
      // Normal flow → only allow higher normal states
      permitted = (Object.entries(this.ESTADO_ORDEN) as [string, number][])
        .filter(([key, orden]) => orden > ordenActual && !this.GARANTIA_STATES.has(key) && !this.ESTADOS_FINALES.has(key))
        .map(([key]) => key as EstadoReparacion);
    }

    return { permitted };
  }

  async assignTechnician(id: string, tecnico_id: string, currentUser: any) {
    return this.update(id, { tecnico_asignado_id: tecnico_id }, currentUser);
  }

  async addPart(id: string, data: AddPartDto, currentUser: any) {
    const validatedData = data;

    return await this.prisma.$transaction(async (tx) => {
      const repair = await tx.repair.findUnique({
        where: { id },
      });

      if (!repair) {
        throw new NotFoundException('Reparación no encontrada');
      }

      // Validar permisos (empresa) dentro de la transacción
      if (currentUser.rol !== 'DESARROLLADOR' && repair.empresa_id !== currentUser.empresa_id) {
        throw new ForbiddenException('La reparación no pertenece a tu empresa');
      }

      // Verificar que el repuesto exista en stock
      const stockItem = await tx.stockItem.findUnique({
        where: { id: validatedData.repuesto_id },
      });

      if (!stockItem) {
        throw new NotFoundException('Repuesto no encontrado en inventario');
      }

      if (stockItem.empresa_id !== currentUser.empresa_id) {
        throw new ForbiddenException('El repuesto no pertenece a tu empresa');
      }

      // Verificar stock suficiente
      if (stockItem.stock_actual < validatedData.cantidad) {
        throw new BadRequestException('Stock insuficiente');
      }

      // Crear registro de parte usada
      const part = await tx.repairPart.create({
        data: {
          reparacion_id: id,
          repuesto_id: validatedData.repuesto_id,
          nombre: validatedData.nombre,
          cantidad: validatedData.cantidad,
          costo_unitario: validatedData.costo_unitario,
        },
      });

      // Descontar stock
      await tx.stockItem.update({
        where: { id: validatedData.repuesto_id },
        data: {
          stock_actual: { decrement: validatedData.cantidad },
        },
      });

      // Registrar movimiento de stock
      await tx.stockMovement.create({
        data: {
          item_id: validatedData.repuesto_id,
          item_nombre: stockItem.nombre,
          cantidad: validatedData.cantidad,
          tipo: 'salida',
          motivo: 'Uso en reparación',
          referencia_id: id,
          usuario_id: currentUser.id,
        },
      });

      return part;
    });
  }

  async complete(id: string, data: { total_reparacion: number; metodo_pago?: string }, currentUser: any) {
    const repair = await this.findOne(id, currentUser);

    if (repair.estado !== EstadoReparacion.EN_REPARACION && repair.estado !== EstadoReparacion.EN_PRUEBAS_CONTROL_CALIDAD) {
      throw new BadRequestException('Solo se pueden completar reparaciones en EN_REPARACION o EN_PRUEBAS_CONTROL_CALIDAD');
    }

    return this.update(id, {
      estado: EstadoReparacion.REPARADO_PENDIENTE_PAGO,
      total_reparacion: data.total_reparacion,
      metodo_pago_id: data.metodo_pago,
    } as any, currentUser);
  }

  async getByClient(clienteId: string, currentUser: any) {
    const client = await this.prisma.client.findUnique({
      where: { id: clienteId },
    });

    if (!client) {
      throw new NotFoundException('Cliente no encontrado');
    }

    if (currentUser.rol !== 'DESARROLLADOR' && client.empresa_id !== currentUser.empresa_id) {
      throw new ForbiddenException('No tienes permiso para ver las reparaciones de este cliente');
    }

    return this.findAll(currentUser, 1, 100, { cliente_id: clienteId });
  }

  async getByTechnician(tecnicoId: string, currentUser: any) {
    return this.findAll(currentUser, 1, 100, { tecnico_id: tecnicoId });
  }

  async generatePdf(id: string, currentUser: any, includeTechnical = true): Promise<Buffer> {
    const repair: any = await this.prisma.repair.findUnique({
      where: { id },
      include: {
        cliente: true,
        tecnico_asignado: {
          select: {
            id: true,
            nombre: true,
            apellido: true,
          },
        },
      } as any,
    });

    // Leer configuración de BusinessInfo
    let biz: any = {};
    let pdfCfg: any = {};
    let logoBuffer: Buffer | null = null;
    let watermarkBuffer: Buffer | null = null;
    try {
      biz = await (this.prisma as any).businessInfo.findUnique({
        where: { empresa_id: currentUser.empresa_id },
      }) || {};
      const rows = await this.prisma.$queryRawUnsafe(
        'SELECT "pdf_config" FROM "BusinessInfo" WHERE "empresa_id" = $1',
        currentUser.empresa_id,
      );
      if (rows && (rows as any[]).length > 0) {
        pdfCfg = (rows as any[])[0].pdf_config || {};
      }
      // Fetch cuit
      try {
        const cuitRows = await this.prisma.$queryRawUnsafe(
          'SELECT "cuit" FROM "BusinessInfo" WHERE "empresa_id" = $1',
          currentUser.empresa_id,
        );
        if (cuitRows && (cuitRows as any[]).length > 0 && (cuitRows as any[])[0].cuit) {
          pdfCfg.companyCuit = (cuitRows as any[])[0].cuit;
        }
      } catch {}
    } catch {}

    const companyName = biz.nombre_negocio || 'TechFix Reparaciones';
    const companyAddress = biz.direccion || '';
    const companyPhone = biz.telefono || '';
    const companyEmail = biz.email || '';
    const companyCuit = pdfCfg.companyCuit || '';
    const companyLogo = biz.logo_url || '';
    const primaryHex = pdfCfg.primaryColor || '#003fb1';

    // Download logo and watermark
    const axios = require('axios');
    if (companyLogo) {
      try {
        const resp = await axios.get(companyLogo, { responseType: 'arraybuffer', timeout: 5000 });
        logoBuffer = Buffer.from(resp.data);
      } catch {}
    }
    if (pdfCfg.showWatermark && companyLogo) {
      try {
        const resp = await axios.get(companyLogo, { responseType: 'arraybuffer', timeout: 5000 });
        watermarkBuffer = Buffer.from(resp.data);
      } catch {}
    }

    // Convert Buffers to data URIs for jsPDF compatibility
    let logoDataUrl: string | null = null;
    let watermarkDataUrl: string | null = null;
    if (logoBuffer) {
      const ct = 'image/png';
      logoDataUrl = `data:${ct};base64,${logoBuffer.toString('base64')}`;
    }
    if (watermarkBuffer) {
      const ct = 'image/png';
      watermarkDataUrl = `data:${ct};base64,${watermarkBuffer.toString('base64')}`;
    }

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50, size: 'A4', autoFirstPage: false });
      doc.addPage();
      const chunks: Buffer[] = [];

      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      const primaryColor = primaryHex;
      const textColor = '#191c1d';
      const grayColor = '#434654';
      const lightGray = '#f3f4f5';
      const mutedColor = '#555f6d';
      const col1X = 50;
      const col2X = 200;
      const pageBottom = 790;

      const checkPage = (needed: number) => {
        if (y + needed > pageBottom) {
          doc.addPage();
          y = 50;
        }
      };

      let y = 50;

      // ═══ HEADER ═══
      if (logoDataUrl) {
        try {
          doc.image(logoDataUrl, 50, y, { width: 45, height: 45 });
        } catch {
          doc.roundedRect(50, y, 45, 45, 6).fill(primaryColor);
          doc.fontSize(22).font('Helvetica-Bold').fillColor('#ffffff')
            .text((companyName || 'T').charAt(0), 50, y + 10, { width: 45, align: 'center' });
        }
      } else {
        doc.roundedRect(50, y, 45, 45, 6).fill(primaryColor);
        doc.fontSize(22).font('Helvetica-Bold').fillColor('#ffffff')
          .text((companyName || 'T').charAt(0), 50, y + 10, { width: 45, align: 'center' });
      }

      doc.fontSize(18).font('Helvetica-Bold').fillColor(primaryColor)
        .text(companyName, 105, y + 5);

      let infoY = y + 28;
      if (companyAddress) {
        doc.fontSize(8).font('Helvetica').fillColor(grayColor)
          .text(companyAddress, 105, infoY, { width: 280 });
        infoY += 12;
      }
      if (companyCuit) {
        doc.fontSize(8).font('Helvetica').fillColor(grayColor)
          .text(`CUIT: ${companyCuit}`, 105, infoY, { width: 280 });
        infoY += 12;
      }
      if (companyEmail) {
        doc.fontSize(8).font('Helvetica').fillColor(grayColor)
          .text(companyEmail, 105, infoY, { width: 280 });
        infoY += 12;
      }

      doc.fontSize(8).font('Helvetica-Bold').fillColor(mutedColor)
        .text('ORDEN DE SERVICIO', 400, y + 5, { align: 'right', width: 145 });
      doc.fontSize(18).font('Helvetica-Bold').fillColor(textColor)
        .text(repair.numero_reparacion || '#REP-001', 400, y + 18, { align: 'right', width: 145 });
      doc.fontSize(8).font('Helvetica').fillColor(grayColor)
        .text(`Fecha: ${new Date(repair.fecha_ingreso).toLocaleDateString('es-AR')}`, 400, y + 40, { align: 'right', width: 145 });

      y += 60;

      // ═══ CLIENTE / DISPOSITIVO ROW ═══
      checkPage(50);
      doc.fontSize(7).font('Helvetica-Bold').fillColor(mutedColor).text('CLIENTE', col1X, y);
      doc.fontSize(7).font('Helvetica-Bold').fillColor(mutedColor).text('DISPOSITIVO', 170, y);
      doc.fontSize(7).font('Helvetica-Bold').fillColor(mutedColor).text('IMEI', 350, y);
      doc.fontSize(7).font('Helvetica-Bold').fillColor(mutedColor).text('DNI', 450, y);
      y += 12;

      doc.fontSize(10).font('Helvetica-Bold').fillColor(textColor).text(repair.cliente?.nombre_completo || '—', col1X, y, { width: 115 });
      doc.fontSize(10).font('Helvetica-Bold').fillColor(textColor).text(repair.dispositivo || '—', 170, y, { width: 175 });
      doc.fontSize(9).font('Helvetica').fillColor(grayColor).text(repair.numero_serie || '—', 350, y, { width: 95 });
      doc.fontSize(9).font('Helvetica').fillColor(grayColor).text(repair.cliente?.dni || '—', 450, y, { width: 95 });
      y += 14;

      doc.fontSize(8).font('Helvetica').fillColor(grayColor).text(repair.cliente?.telefono || '—', col1X, y, { width: 115 });
      doc.fontSize(8).font('Helvetica').fillColor(grayColor).text(`N/S: ${repair.numero_serie || '—'}`, 170, y, { width: 175 });
      y += 20;

      // ═══ DESCRIPCIÓN DEL PROBLEMA ═══
      checkPage(60);
      doc.rect(50, y, 495, 1).fill(lightGray);
      y += 8;
      doc.fontSize(8).font('Helvetica-Bold').fillColor(textColor).text('DESCRIPCIÓN DEL PROBLEMA', 50, y);
      y += 14;
      const desc = repair.problema_reportado || 'No especificado';
      doc.fontSize(9).font('Helvetica').fillColor(grayColor).text(desc, 50, y, { width: 495, lineGap: 2 });
      y += Math.min(doc.heightOfString(desc, { width: 495, lineGap: 2 }) + 10, 80);

      // ═══ ESTADO ═══
      checkPage(40);
      doc.rect(50, y, 495, 1).fill(lightGray);
      y += 8;
      doc.fontSize(8).font('Helvetica-Bold').fillColor(textColor).text('ESTADO', 50, y);
      y += 14;
      doc.roundedRect(50, y - 2, 80, 16, 4).fill('#dbeafe');
      doc.fontSize(8).font('Helvetica-Bold').fillColor('#1e40af').text(repair.estado || 'INGRESADO', 55, y + 1);
      y += 25;

      // ═══ GARANTÍA Y CONDICIONES ═══
      checkPage(70);
      doc.rect(50, y, 495, 1).fill(lightGray);
      y += 8;
      doc.fontSize(8).font('Helvetica-Bold').fillColor(textColor).text('GARANTÍA Y CONDICIONES', 50, y);
      y += 14;
      const warrantyText = pdfCfg.warrantyTerms || 'La reparación incluye garantía por defectos de fabricación y mano de obra. No cubre daños por humedad, golpes, caídas, mal uso o intentos de reparación no autorizados.';
      doc.fontSize(7).font('Helvetica').fillColor(grayColor).text(warrantyText, 50, y, { width: 495, lineGap: 2 });
      y += Math.min(doc.heightOfString(warrantyText, { width: 495, lineGap: 2 }) + 10, 60);

      // ═══ TOTAL ═══
      checkPage(50);
      doc.fontSize(8).font('Helvetica-Bold').fillColor(mutedColor).text('TOTAL ESTIMADO', 380, y, { align: 'right', width: 165 });
      doc.fontSize(22).font('Helvetica-Bold').fillColor(primaryColor).text(`$${repair.total_reparacion?.toString() || '0'}`, 380, y + 12, { align: 'right', width: 165 });
      doc.fontSize(7).font('Helvetica').fillColor(grayColor).text('Excl. impuestos aplicables', 380, y + 38, { align: 'right', width: 165 });
      y += 55;

      if (includeTechnical) {
        // ═══ LÍNEA DE CORTE ═══
        if (y + 230 > pageBottom) { doc.addPage(); y = 50; }
        doc.save();
        doc.moveTo(50, y).lineTo(545, y).dash(3, { space: 3 }).strokeColor('#737686').lineWidth(0.5).stroke();
        doc.restore();
        doc.fontSize(7).font('Helvetica').fillColor('#737686').text('✂ Cortar aquí para copia técnica — conservar para el técnico', 150, y - 8, { width: 290, align: 'center' });
        y += 12;
        doc.save(); doc.rect(48, y, 499, 225).fill('#f8fafc'); doc.restore();
        y += 6;

        // ═══ COPIA DE RUTA TÉCNICA ═══
        doc.fontSize(7).font('Helvetica-Bold').fillColor(mutedColor).text('COPIA DE RUTA TÉCNICA', 50, y);
        doc.fontSize(12).font('Helvetica-Bold').fillColor(textColor).text(repair.numero_reparacion || '#REP-001', 50, y + 12);

        doc.roundedRect(450, y + 8, 95, 20, 4).fill('#dbeafe');
        doc.fontSize(7).font('Helvetica-Bold').fillColor('#1e40af').text('ESTÁNDAR', 455, y + 14, { width: 85, align: 'center' });
        doc.fontSize(7).font('Helvetica-Bold').fillColor(mutedColor).text('PRIORIDAD', 450, y - 2, { width: 95, align: 'center' });
        y += 35;

        // ═══ DISPOSITIVO + PARTES ═══
        doc.fontSize(7).font('Helvetica-Bold').fillColor(mutedColor).text('DISPOSITIVO', col1X, y);
        doc.fontSize(8).font('Helvetica').fillColor(grayColor).text(repair.dispositivo || '—', col1X, y + 12, { width: 140 });
        doc.fontSize(8).font('Helvetica').fillColor(grayColor).text(`Marca: ${repair.numero_serie || '—'}`, col1X, y + 24, { width: 140 });

        doc.fontSize(7).font('Helvetica-Bold').fillColor(mutedColor).text('N° DE PARTE / DESCRIPCIÓN', col2X, y);
        doc.fontSize(7).font('Helvetica-Bold').fillColor(mutedColor).text('CANT.', 400, y);
        doc.fontSize(7).font('Helvetica-Bold').fillColor(mutedColor).text('UBICACIÓN', 445, y);

        doc.moveTo(col2X, y + 10).lineTo(545, y + 10).strokeColor('#c3c5d7').lineWidth(0.5).stroke();

        const parts = [
          { desc: 'Repuesto de ejemplo 1', cant: '1', ubic: 'Estante A-4' },
          { desc: 'Repuesto de ejemplo 2', cant: '1', ubic: 'Contenedor 12' },
        ];
        parts.forEach((p, i) => {
          const py = y + 16 + (i * 16);
          doc.fontSize(8).font('Helvetica').fillColor(grayColor).text(p.desc, col2X, py, { width: 195 });
          doc.fontSize(8).font('Helvetica').fillColor(grayColor).text(p.cant, 400, py, { width: 40 });
          doc.fontSize(8).font('Helvetica').fillColor(grayColor).text(p.ubic, 445, py, { width: 100 });
        });

        y += 55;

        // ═══ DESCRIPCIÓN DEL PROBLEMA (copia técnica) ═══
        checkPage(55);
        doc.fontSize(7).font('Helvetica-Bold').fillColor(mutedColor).text('DESCRIPCIÓN DEL PROBLEMA', col2X, y);
        doc.rect(col2X, y + 12, 345, 30).stroke();
        doc.fontSize(7).font('Helvetica').fillColor(grayColor).text(desc, col2X + 5, y + 18, { width: 335, lineGap: 1 });
        y += 55;

        // ═══ NOMBRE DEL TÉCNICO ASIGNADO ═══
        const techName = repair.tecnico_asignado
          ? `${repair.tecnico_asignado.apellido || ''} ${repair.tecnico_asignado.nombre || ''}`.trim()
          : '';
        doc.fontSize(7).font('Helvetica-Bold').fillColor(mutedColor).text('NOMBRE DEL TÉCNICO ASIGNADO', 50, y);
        doc.fontSize(8).font('Helvetica').fillColor(grayColor).text(techName || '_________________', 50, y + 12, { width: 145 });
      }

      // ═══ MARCA DE AGUA ═══
      if (watermarkBuffer) {
        try {
          const pages = doc.bufferedPageRange();
          for (let i = pages.start; i < pages.start + pages.count; i++) {
            doc.switchToPage(i);
            doc.save();
            doc.opacity(0.06);
            doc.image(watermarkBuffer, 170, 300, { fit: [200, 200], align: 'center', valign: 'center' });
            doc.restore();
          }
        } catch {}
      }

      doc.end();
    });
  }

  async generateConfigPdf(config: GenerateConfigPdfDto): Promise<Buffer> {
    // Download logo and watermark before creating PDF
    let logoBuffer: Buffer | null = null;
    let watermarkBuffer: Buffer | null = null;
    const axios = require('axios');

    if (config.companyLogo) {
      try {
        const resp = await axios.get(config.companyLogo, { responseType: 'arraybuffer', timeout: 5000 });
        logoBuffer = Buffer.from(resp.data);
      } catch { /* ignore */ }
    }

    if (config.showWatermark) {
      const wmUrl = config.watermarkUrl || config.companyLogo;
      if (wmUrl) {
        try {
          const resp = await axios.get(wmUrl, { responseType: 'arraybuffer', timeout: 5000 });
          watermarkBuffer = Buffer.from(resp.data);
        } catch { /* ignore */ }
      }
    }

    // Convert Buffers to data URIs for jsPDF compatibility
    let logoDataUrl: string | null = null;
    let watermarkDataUrl: string | null = null;
    if (logoBuffer) {
      const ct = 'image/png';
      logoDataUrl = `data:${ct};base64,${logoBuffer.toString('base64')}`;
    }
    if (watermarkBuffer) {
      const ct = 'image/png';
      watermarkDataUrl = `data:${ct};base64,${watermarkBuffer.toString('base64')}`;
    }

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50, size: 'A4', autoFirstPage: false });
      doc.addPage();
      const chunks: Buffer[] = [];

      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      const primaryColor = '#003fb1';
      const textColor = '#191c1d';
      const grayColor = '#434654';
      const lightGray = '#f3f4f5';
      const mutedColor = '#555f6d';
      const col1X = 50;
      const col2X = 200;
      const pageBottom = 790;

      const checkPage = (needed: number) => {
        if (y + needed > pageBottom) {
          doc.addPage();
          y = 50;
        }
      };

      let y = 50;

      // ═══ HEADER ═══
      // Logo o cuadrado con inicial
      if (logoDataUrl) {
        try {
          doc.image(logoDataUrl, 50, y, { width: 45, height: 45 });
        } catch {
          doc.roundedRect(50, y, 45, 45, 6).fill(primaryColor);
          doc.fontSize(22).font('Helvetica-Bold').fillColor('#ffffff')
            .text((config.companyName || 'T').charAt(0), 50, y + 10, { width: 45, align: 'center' });
        }
      } else {
        doc.roundedRect(50, y, 45, 45, 6).fill(primaryColor);
        doc.fontSize(22).font('Helvetica-Bold').fillColor('#ffffff')
          .text((config.companyName || 'T').charAt(0), 50, y + 10, { width: 45, align: 'center' });
      }

      doc.fontSize(18).font('Helvetica-Bold').fillColor(primaryColor)
        .text(config.companyName || 'TechServe Pro', 105, y + 5);

      let infoY = y + 28;
      if (config.companyAddress) {
        doc.fontSize(8).font('Helvetica').fillColor(grayColor)
          .text(config.companyAddress, 105, infoY, { width: 280 });
        infoY += 12;
      }
      if (config.companyCuit) {
        doc.fontSize(8).font('Helvetica').fillColor(grayColor)
          .text(`CUIT: ${config.companyCuit}`, 105, infoY, { width: 280 });
        infoY += 12;
      }
      if (config.companyEmail) {
        doc.fontSize(8).font('Helvetica').fillColor(grayColor)
          .text(config.companyEmail, 105, infoY, { width: 280 });
        infoY += 12;
      }

      doc.fontSize(8).font('Helvetica-Bold').fillColor(mutedColor)
        .text('ORDEN DE SERVICIO', 400, y + 5, { align: 'right', width: 145 });
      doc.fontSize(18).font('Helvetica-Bold').fillColor(textColor)
        .text(config.orderNumber || '#REP-TECH-01', 400, y + 18, { align: 'right', width: 145 });
      doc.fontSize(8).font('Helvetica').fillColor(grayColor)
        .text(`Fecha: ${config.orderDate || new Date().toLocaleDateString('es-AR')}`, 400, y + 40, { align: 'right', width: 145 });

      y += 60;

      // ═══ CLIENTE / DISPOSITIVO ROW ═══
      checkPage(50);
      doc.fontSize(7).font('Helvetica-Bold').fillColor(mutedColor).text('CLIENTE', col1X, y);
      doc.fontSize(7).font('Helvetica-Bold').fillColor(mutedColor).text('DISPOSITIVO', 170, y);
      doc.fontSize(7).font('Helvetica-Bold').fillColor(mutedColor).text('IMEI', 350, y);
      doc.fontSize(7).font('Helvetica-Bold').fillColor(mutedColor).text('DNI', 450, y);
      y += 12;

      doc.fontSize(10).font('Helvetica-Bold').fillColor(textColor).text(config.clientName || '—', col1X, y, { width: 115 });
      doc.fontSize(10).font('Helvetica-Bold').fillColor(textColor).text(config.deviceModel || '—', 170, y, { width: 175 });
      doc.fontSize(9).font('Helvetica').fillColor(grayColor).text(config.deviceImei || 'SIN IMEI ', 350, y, { width: 95 });
      doc.fontSize(9).font('Helvetica').fillColor(grayColor).text(config.clientId || '—', 450, y, { width: 95 });
      y += 14;

      doc.fontSize(8).font('Helvetica').fillColor(grayColor).text(config.clientPhone || '—', col1X, y, { width: 115 });
      doc.fontSize(8).font('Helvetica').fillColor(grayColor).text(`N/S: ${config.deviceSerial || '—'}`, 170, y, { width: 175 });
      y += 20;

      // ═══ DESCRIPCIÓN DEL PROBLEMA ═══
      checkPage(60);
      doc.rect(50, y, 495, 1).fill(lightGray);
      y += 8;
      doc.fontSize(8).font('Helvetica-Bold').fillColor(textColor).text('DESCRIPCIÓN DEL PROBLEMA', 50, y);
      y += 14;
      doc.fontSize(9).font('Helvetica').fillColor(grayColor).text(config.repairDescription || 'No especificado', 50, y, { width: 495, lineGap: 2 });
      y += Math.min(doc.heightOfString(config.repairDescription || 'No especificado', { width: 495, lineGap: 2 }) + 10, 80);

      // ═══ ESTADO ═══
      checkPage(40);
      doc.rect(50, y, 495, 1).fill(lightGray);
      y += 8;
      doc.fontSize(8).font('Helvetica-Bold').fillColor(textColor).text('ESTADO', 50, y);
      y += 14;
      doc.roundedRect(50, y - 2, 80, 16, 4).fill('#dbeafe');
      doc.fontSize(8).font('Helvetica-Bold').fillColor('#1e40af').text('INGRESADO', 55, y + 1);
      y += 25;

      // ═══ GARANTÍA Y CONDICIONES ═══
      checkPage(70);
      doc.rect(50, y, 495, 1).fill(lightGray);
      y += 8;
      doc.fontSize(8).font('Helvetica-Bold').fillColor(textColor).text('GARANTÍA Y CONDICIONES', 50, y);
      y += 14;
      const warrantyText = config.warrantyTerms || 'La reparación incluye garantía por defectos de fabricación y mano de obra. No cubre daños por humedad, golpes, caídas, mal uso o intentos de reparación no autorizados.';
      doc.fontSize(7).font('Helvetica').fillColor(grayColor).text(warrantyText, 50, y, { width: 495, lineGap: 2 });
      y += Math.min(doc.heightOfString(warrantyText, { width: 495, lineGap: 2 }) + 10, 60);

      // ═══ TOTAL ═══
      checkPage(50);
      doc.fontSize(8).font('Helvetica-Bold').fillColor(mutedColor).text('TOTAL ESTIMADO', 380, y, { align: 'right', width: 165 });
      doc.fontSize(22).font('Helvetica-Bold').fillColor(primaryColor).text(`$${config.totalPrice || '0'}`, 380, y + 12, { align: 'right', width: 165 });
      doc.fontSize(7).font('Helvetica').fillColor(grayColor).text('Excl. impuestos aplicables', 380, y + 38, { align: 'right', width: 165 });
      y += 55;

      // ═══ LÍNEA DE CORTE ═══
      if (y + 230 > pageBottom) { doc.addPage(); y = 50; }
      doc.save();
      doc.moveTo(50, y).lineTo(545, y).dash(3, { space: 3 }).strokeColor('#737686').lineWidth(0.5).stroke();
      doc.restore();
      doc.fontSize(7).font('Helvetica').fillColor('#737686').text('✂ Cortar aquí para copia técnica — conservar para el técnico', 150, y - 8, { width: 290, align: 'center' });
      y += 12;
      doc.save(); doc.rect(48, y, 499, 225).fill('#f8fafc'); doc.restore();
      y += 6;

      // ═══ COPIA DE RUTA TÉCNICA ═══
      doc.fontSize(7).font('Helvetica-Bold').fillColor(mutedColor).text('COPIA DE RUTA TÉCNICA', 50, y);
      doc.fontSize(12).font('Helvetica-Bold').fillColor(textColor).text(config.orderNumber || '#REP-TECH-01', 50, y + 12);

      doc.roundedRect(450, y + 8, 95, 20, 4).fill('#dbeafe');
      doc.fontSize(7).font('Helvetica-Bold').fillColor('#1e40af').text('ESTÁNDAR', 455, y + 14, { width: 85, align: 'center' });
      doc.fontSize(7).font('Helvetica-Bold').fillColor(mutedColor).text('PRIORIDAD', 450, y - 2, { width: 95, align: 'center' });
      y += 35;

      // ═══ DISPOSITIVO + PARTES ═══
      doc.fontSize(7).font('Helvetica-Bold').fillColor(mutedColor).text('DISPOSITIVO', col1X, y);
      doc.fontSize(8).font('Helvetica').fillColor(grayColor).text(config.deviceModel || '—', col1X, y + 12, { width: 140 });
      doc.fontSize(8).font('Helvetica').fillColor(grayColor).text(`Marca: ${config.deviceSerial || '—'}`, col1X, y + 24, { width: 140 });

      doc.fontSize(7).font('Helvetica-Bold').fillColor(mutedColor).text('N° DE PARTE / DESCRIPCIÓN', col2X, y);
      doc.fontSize(7).font('Helvetica-Bold').fillColor(mutedColor).text('CANT.', 400, y);
      doc.fontSize(7).font('Helvetica-Bold').fillColor(mutedColor).text('UBICACIÓN', 445, y);

      doc.moveTo(col2X, y + 10).lineTo(545, y + 10).strokeColor('#c3c5d7').lineWidth(0.5).stroke();

      const parts = [
        { desc: 'Repuesto de ejemplo 1', cant: '1', ubic: 'Estante A-4' },
        { desc: 'Repuesto de ejemplo 2', cant: '1', ubic: 'Contenedor 12' },
      ];
      parts.forEach((p, i) => {
        const py = y + 16 + (i * 16);
        doc.fontSize(8).font('Helvetica').fillColor(grayColor).text(p.desc, col2X, py, { width: 195 });
        doc.fontSize(8).font('Helvetica').fillColor(grayColor).text(p.cant, 400, py, { width: 40 });
        doc.fontSize(8).font('Helvetica').fillColor(grayColor).text(p.ubic, 445, py, { width: 100 });
      });

      y += 55;

      // ═══ DESCRIPCIÓN DEL PROBLEMA (copia técnica) ═══
      checkPage(55);
      doc.fontSize(7).font('Helvetica-Bold').fillColor(mutedColor).text('DESCRIPCIÓN DEL PROBLEMA', col2X, y);
      doc.rect(col2X, y + 12, 345, 30).stroke();
      doc.fontSize(7).font('Helvetica').fillColor(grayColor).text(config.repairDescription || '[Descripción del problema...]', col2X + 5, y + 18, { width: 335, lineGap: 1 });
      y += 55;

      // ═══ NOMBRE DEL TÉCNICO ASIGNADO ═══
      doc.fontSize(7).font('Helvetica-Bold').fillColor(mutedColor).text('NOMBRE DEL TÉCNICO ASIGNADO', 50, y);
      doc.fontSize(8).font('Helvetica').fillColor(grayColor).text(config.technicianName || '_________________', 50, y + 12, { width: 145 });

      // ═══ MARCA DE AGUA ═══
      if (watermarkDataUrl) {
        try {
          const pages = doc.bufferedPageRange();
          for (let i = pages.start; i < pages.start + pages.count; i++) {
            doc.switchToPage(i);
            doc.save();
            doc.opacity(0.06);
            doc.image(watermarkDataUrl, 170, 300, { fit: [200, 200], align: 'center', valign: 'center' });
            doc.restore();
          }
        } catch { /* ignore */ }
      }

      doc.end();
    });
  }

  async findByOrderNumber(numeroReparacion: string) {
    const repair: any = await this.prisma.repair.findUnique({
      where: { numero_reparacion: numeroReparacion },
    });

    if (!repair) {
      throw new NotFoundException('Reparación no encontrada');
    }

    // Endpoint público: solo exponer información no sensible (sin datos del cliente)
    return {
      numero_reparacion: repair.numero_reparacion,
      estado: repair.estado,
      dispositivo: repair.dispositivo,
      marca: repair.marca,
      modelo: repair.modelo,
      problema_reportado: repair.problema_reportado,
      diagnosis: repair.diagnosis,
      reparacion_realizada: repair.reparacion_realizada,
      fecha_ingreso: repair.fecha_ingreso,
      fecha_estimada_entrega: repair.fecha_estimada_entrega,
      fecha_entrega: repair.fecha_entrega,
      total_reparacion: repair.total_reparacion,
      garantia_meses: repair.garantia_meses,
      tecnico_asignado: repair.tecnico_asignado,
    };
  }
}
