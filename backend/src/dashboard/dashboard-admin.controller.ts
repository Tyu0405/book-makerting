import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';

@ApiTags('Admin Dashboard')
@Controller('admin/dashboard')
export class DashboardAdminController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('stats')
  @ApiOperation({ summary: 'Lấy thống kê tổng quan (Dashboard) 30 ngày' })
  getStats() {
    return this.dashboardService.getStats();
  }
}
