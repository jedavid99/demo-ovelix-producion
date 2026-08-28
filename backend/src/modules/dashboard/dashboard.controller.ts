import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { DashboardService } from './dashboard.service';

@Controller('dashboard')
@UseGuards(JwtAuthGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get()
  async getDashboard(
    @Req() req: any,
    @Query('period') period?: string,
    @Query('date') date?: string,
  ) {
    const empresaId = req.user.empresa_id;
    const days = period === '30d' ? 30 : period === '7d' ? 7 : 7;
    return this.dashboardService.getStats(empresaId, days, date);
  }
}
