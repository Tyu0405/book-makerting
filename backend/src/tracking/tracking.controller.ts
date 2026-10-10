import {
  Controller,
  Get,
  Param,
  Req,
  Res,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { Request, Response } from 'express';
import { TrackingService } from './tracking.service';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('Tracking')
@Controller('go')
export class TrackingController {
  constructor(private readonly trackingService: TrackingService) {}

  @Public()
  @Get(':linkId')
  @ApiOperation({ summary: 'Chuyển hướng liên kết tiếp thị liên kết (302) và ghi nhận click' })
  @ApiResponse({ status: 302, description: 'Chuyển hướng đến sàn thương mại điện tử' })
  async redirect(
    @Param('linkId', ParseIntPipe) linkId: number,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const ip = req.ip || req.socket.remoteAddress || '127.0.0.1';
    const userAgent = req.headers['user-agent'];
    const referrer = req.headers['referer'] || req.headers['referrer'];

    const redirectUrl = await this.trackingService.trackAndGetRedirectUrl(
      linkId,
      ip,
      userAgent,
      Array.isArray(referrer) ? referrer[0] : referrer,
    );

    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex');
    return res.redirect(302, redirectUrl);
  }
}
