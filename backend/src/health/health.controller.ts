import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { HealthService } from './health.service';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Kiểm tra trạng thái hoạt động của hệ thống và cơ sở dữ liệu' })
  @ApiResponse({ status: 200, description: 'Hệ thống và cơ sở dữ liệu hoạt động bình thường' })
  @ApiResponse({ status: 503, description: 'Cơ sở dữ liệu không khả dụng' })
  check() {
    return this.healthService.check();
  }
}
