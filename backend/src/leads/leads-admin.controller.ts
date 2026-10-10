import {
  Controller,
  Get,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  Res,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { LeadsService } from './leads.service';
import {
  LeadAdminQueryDto,
  UpdateLeadStatusDto,
} from './dto/lead.dto';
import { Roles } from '../common/decorators/roles.decorator';

@ApiTags('Admin Leads')
@Controller('admin/leads')
export class LeadsAdminController {
  constructor(private readonly leadsService: LeadsService) {}

  @Get()
  @ApiOperation({ summary: 'Lấy danh sách khách hàng tiềm năng' })
  findAll(@Query() query: LeadAdminQueryDto) {
    return this.leadsService.findAllAdmin(query);
  }

  @Get('export')
  @ApiOperation({ summary: 'Xuất file CSV danh sách leads (UTF-8 BOM)' })
  async exportCsv(@Res() res: Response) {
    const csvData = await this.leadsService.exportCsv();
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="leads-${new Date().toISOString().slice(0, 10)}.csv"`,
    );
    res.send(csvData);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật trạng thái xử lý của lead' })
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateLeadStatusDto,
  ) {
    return this.leadsService.updateStatus(id, dto);
  }

  @Roles('ADMIN')
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Xóa bản ghi lead (chỉ ADMIN)' })
  remove(@Param('id') id: string) {
    return this.leadsService.remove(id);
  }
}
