import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, ParseUUIDPipe } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ProvidersService } from './providers.service';
import { CreateProviderDto, createProviderSchema } from './dto/create-provider.dto';
import { UpdateProviderDto, updateProviderSchema } from './dto/update-provider.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';

@ApiTags('Proveedores')
@ApiBearerAuth()
@Controller('providers')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProvidersController {
  constructor(private providersService: ProvidersService) {}

  @ApiOperation({ summary: 'Listar todos los proveedores' })
  @Get()
  @Roles('DESARROLLADOR', 'ADMIN', 'RECEPCIONISTA', 'TECNICO', 'VENTAS')
  async findAll(@Query('search') search?: string, @Query('tipo_mercancia') tipo_mercancia?: string) {
    return this.providersService.findAll(search, tipo_mercancia);
  }

  @ApiOperation({ summary: 'Obtener un proveedor por ID' })
  @Get(':id')
  @Roles('DESARROLLADOR', 'ADMIN', 'RECEPCIONISTA', 'TECNICO', 'VENTAS')
  async findOne(@Param('id', new ParseUUIDPipe({ version: '4' })) id: string) {
    return this.providersService.findOne(id);
  }

  @ApiOperation({ summary: 'Crear un nuevo proveedor' })
  @Post()
  @Roles('DESARROLLADOR', 'ADMIN', 'RECEPCIONISTA')
  async create(@Body(new ZodValidationPipe(createProviderSchema)) dto: CreateProviderDto) {
    return this.providersService.create(dto);
  }

  @ApiOperation({ summary: 'Actualizar un proveedor' })
  @Put(':id')
  @Roles('DESARROLLADOR', 'ADMIN', 'RECEPCIONISTA')
  async update(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body(new ZodValidationPipe(updateProviderSchema)) dto: UpdateProviderDto,
  ) {
    return this.providersService.update(id, dto);
  }

  @ApiOperation({ summary: 'Eliminar un proveedor' })
  @Delete(':id')
  @Roles('DESARROLLADOR', 'ADMIN')
  async remove(@Param('id', new ParseUUIDPipe({ version: '4' })) id: string) {
    return this.providersService.remove(id);
  }
}
