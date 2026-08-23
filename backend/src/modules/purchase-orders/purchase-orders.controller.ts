import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { PurchaseOrdersService } from './purchase-orders.service';
import { CreatePurchaseOrderDto, createPurchaseOrderSchema } from './dto/create-purchase-order.dto';
import { UpdatePurchaseOrderDto, updatePurchaseOrderSchema } from './dto/update-purchase-order.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';

@ApiTags('Órdenes de Compra')
@ApiBearerAuth()
@Controller('purchase-orders')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PurchaseOrdersController {
  constructor(private service: PurchaseOrdersService) {}

  @Get()
  @Roles('DESARROLLADOR', 'ADMIN', 'RECEPCIONISTA', 'TECNICO', 'VENTAS')
  @ApiOperation({ summary: 'Listar órdenes de compra' })
  findAll(
    @Request() req: any,
    @Query('search') search?: string,
    @Query('estado') estado?: string,
  ) {
    return this.service.findAll(req.user.empresa_id, search, estado);
  }

  @Get('providers')
  @Roles('DESARROLLADOR', 'ADMIN', 'RECEPCIONISTA', 'TECNICO', 'VENTAS')
  @ApiOperation({ summary: 'Obtener proveedores para selector' })
  getProviders(@Request() req: any) {
    return this.service.getProviders(req.user.empresa_id);
  }

  @Get('products')
  @Roles('DESARROLLADOR', 'ADMIN', 'RECEPCIONISTA', 'TECNICO', 'VENTAS')
  @ApiOperation({ summary: 'Obtener productos para selector' })
  getProducts(@Query('search') search?: string) {
    return this.service.getProducts(search);
  }

  @Get(':id')
  @Roles('DESARROLLADOR', 'ADMIN', 'RECEPCIONISTA', 'TECNICO', 'VENTAS')
  @ApiOperation({ summary: 'Obtener orden de compra por ID' })
  findOne(@Param('id') id: string, @Request() req: any) {
    return this.service.findOne(id, req.user.empresa_id);
  }

  @Post()
  @Roles('DESARROLLADOR', 'ADMIN', 'RECEPCIONISTA')
  @ApiOperation({ summary: 'Crear orden de compra' })
  create(
    @Body(new ZodValidationPipe(createPurchaseOrderSchema)) dto: CreatePurchaseOrderDto,
    @Request() req: any,
  ) {
    return this.service.create(dto, req.user.empresa_id);
  }

  @Put(':id')
  @Roles('DESARROLLADOR', 'ADMIN', 'RECEPCIONISTA')
  @ApiOperation({ summary: 'Actualizar orden de compra' })
  update(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updatePurchaseOrderSchema)) dto: UpdatePurchaseOrderDto,
    @Request() req: any,
  ) {
    return this.service.update(id, dto, req.user.empresa_id);
  }

  @Delete(':id')
  @Roles('DESARROLLADOR', 'ADMIN')
  @ApiOperation({ summary: 'Eliminar orden de compra' })
  remove(@Param('id') id: string, @Request() req: any) {
    return this.service.remove(id, req.user.empresa_id);
  }
}
