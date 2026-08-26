import { Controller, Get, Put, Patch, Post, Body, Query, UseGuards, Request, Res } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { Response } from 'express';
import { BusinessInfoService } from './business-info.service';
import { UpdateBusinessInfoDto, updateBusinessInfoSchema } from './dto/update-business-info.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { Public } from '../../common/decorators/public.decorator';
@ApiTags('Información de la Empresa')
@ApiBearerAuth()
@Controller('business-info')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BusinessInfoController {
  private logoCache = new Map<string, { dataUrl: string; expires: number }>();
  private readonly LOGO_TTL = 5 * 60 * 1000; // 5 min
  constructor(private businessInfoService: BusinessInfoService) {}

  @ApiOperation({ summary: 'Obtener la información de la empresa' })
  @Get()
  @Roles('DESARROLLADOR', 'ADMIN')
  async get(@Request() req) {
    return this.businessInfoService.get(req.user);
  }

  @ApiOperation({ summary: 'Actualizar la información de la empresa' })
  @Put()
  @Roles('DESARROLLADOR', 'ADMIN')
  async update(@Body(new ZodValidationPipe(updateBusinessInfoSchema)) updateBusinessInfoDto: UpdateBusinessInfoDto, @Request() req) {
    return this.businessInfoService.update(updateBusinessInfoDto, req.user);
  }

  @ApiOperation({ summary: 'Actualizar el logo de la empresa' })
  @Patch('logo')
  @Roles('DESARROLLADOR', 'ADMIN')
  async updateLogo(@Body('logo_url') logoUrl: string, @Request() req) {
    return this.businessInfoService.updateLogo(logoUrl, req.user);
  }

  @Public()
  @Get('logo-proxy')
  async proxyLogo(@Query('url') url: string, @Res() res: Response) {
    try {
      if (!url || typeof url !== 'string') {
        return res.status(400).json({ error: 'url query param required' });
      }
      const cached = this.logoCache.get(url);
      if (cached && cached.expires > Date.now()) {
        res.setHeader('X-Cache', 'HIT');
        return res.json({ dataUrl: cached.dataUrl });
      }
      const response = await fetch(url);
      if (!response.ok) {
        return res.status(502).json({ error: 'Failed to fetch image' });
      }
      const buffer = Buffer.from(await response.arrayBuffer());
      const contentType = response.headers.get('content-type') || 'image/png';
      const base64 = buffer.toString('base64');
      const dataUrl = `data:${contentType};base64,${base64}`;
      this.logoCache.set(url, { dataUrl, expires: Date.now() + this.LOGO_TTL });
      res.setHeader('X-Cache', 'MISS');
      res.json({ dataUrl });
    } catch (err) {
      res.status(500).json({ error: 'Proxy error' });
    }
  }
}
