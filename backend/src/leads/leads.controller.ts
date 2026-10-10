import { Controller, Post, Body, Req, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { Request } from 'express';
import { Throttle } from '@nestjs/throttler';
import { LeadsService } from './leads.service';
import { CreateLeadDto } from './dto/lead.dto';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('Leads')
@Controller('leads')
export class LeadsController {
  constructor(private readonly leadsService: LeadsService) {}

  @Public()
  @Throttle({ default: { limit: 5, ttl: 600000 } }) // 5 lần / 10 phút / IP
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Gửi form đăng ký tư vấn / nhận tin (Public)' })
  @ApiResponse({ status: 201, description: 'Đã tiếp nhận yêu cầu' })
  @ApiResponse({ status: 400, description: 'Dữ liệu không hợp lệ hoặc chưa đồng ý điều khoản' })
  create(@Body() dto: CreateLeadDto, @Req() req: Request) {
    const ip = req.ip || req.socket.remoteAddress || '127.0.0.1';
    return this.leadsService.create(dto, ip);
  }
}
