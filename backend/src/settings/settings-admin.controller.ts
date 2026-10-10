import { Controller, Get, Put, Body } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { SettingsService } from './settings.service';
import { UpdateSettingsDto } from './dto/settings.dto';
import { Roles } from '../common/decorators/roles.decorator';

@ApiTags('Admin Settings')
@Roles('ADMIN')
@Controller('admin/settings')
export class SettingsAdminController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  @ApiOperation({ summary: 'Lấy cấu hình hệ thống (chỉ ADMIN)' })
  getAllSettings() {
    return this.settingsService.getAllSettings();
  }

  @Put()
  @ApiOperation({ summary: 'Cập nhật cấu hình hệ thống (chỉ ADMIN)' })
  updateSettings(@Body() dto: UpdateSettingsDto) {
    return this.settingsService.updateSettings(dto.settings);
  }
}
