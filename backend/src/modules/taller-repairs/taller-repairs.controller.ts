import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { TallerRepairsService } from './taller-repairs.service';
import { createTallerRepairSchema, CreateTallerRepairDto } from './dto/create-taller-repair.dto';
import { updateTallerRepairSchema, UpdateTallerRepairDto } from './dto/update-taller-repair.dto';

@ApiTags('Reparaciones de Taller')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('taller-repairs')
export class TallerRepairsController {
  constructor(private readonly tallerRepairsService: TallerRepairsService) {}

  @Post()
  @Roles('DESARROLLADOR', 'ADMIN', 'RECEPCIONISTA')
  @ApiOperation({ summary: 'Crear una reparación de taller' })
  async create(
    @Body(new ZodValidationPipe(createTallerRepairSchema)) createDto: CreateTallerRepairDto,
    @Request() req: any,
  ) {
    return this.tallerRepairsService.create(createDto, req.user.empresa_id);
  }

  @Get()
  @Roles('DESARROLLADOR', 'ADMIN', 'RECEPCIONISTA')
  @ApiOperation({ summary: 'Listar reparaciones de taller' })
  async findAll(
    @Query('taller_id') tallerId: string,
    @Request() req: any,
  ) {
    return this.tallerRepairsService.findAll(req.user.empresa_id, tallerId);
  }

  @Get(':id')
  @Roles('DESARROLLADOR', 'ADMIN', 'RECEPCIONISTA')
  @ApiOperation({ summary: 'Obtener una reparación de taller por ID' })
  async findOne(@Param('id') id: string, @Request() req: any) {
    return this.tallerRepairsService.findOne(id, req.user.empresa_id);
  }

  @Put(':id')
  @Roles('DESARROLLADOR', 'ADMIN', 'RECEPCIONISTA')
  @ApiOperation({ summary: 'Actualizar una reparación de taller' })
  async update(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updateTallerRepairSchema)) updateDto: UpdateTallerRepairDto,
    @Request() req: any,
  ) {
    return this.tallerRepairsService.update(id, updateDto, req.user.empresa_id);
  }

  @Delete(':id')
  @Roles('DESARROLLADOR', 'ADMIN')
  @ApiOperation({ summary: 'Eliminar una reparación de taller' })
  async remove(@Param('id') id: string, @Request() req: any) {
    return this.tallerRepairsService.remove(id, req.user.empresa_id);
  }

  @Put(':id/toggle-pago')
  @Roles('DESARROLLADOR', 'ADMIN', 'RECEPCIONISTA')
  @ApiOperation({ summary: 'Toggle estado de pago de una reparación de taller' })
  async togglePago(@Param('id') id: string, @Request() req: any) {
    return this.tallerRepairsService.togglePago(id, req.user.empresa_id);
  }
}
