import { ExecutionContext, Injectable, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(
    private readonly reflector: Reflector,
    private readonly configService: ConfigService,
  ) {
    super();
  }

  canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    const request = context.switchToHttp().getRequest<Request>();

    // CSRF check: Với các request thay đổi trạng thái (POST/PUT/PATCH/DELETE)
    // Nếu có header Origin, phải khớp với SITE_URL cấu hình
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method)) {
      const origin = request.headers['origin'];
      const siteUrl = this.configService.get<string>('SITE_URL');
      if (origin && siteUrl) {
        try {
          const originUrl = new URL(origin as string).origin;
          const configuredUrl = new URL(siteUrl).origin;
          // Cho phép nếu khớp hoặc nếu đang ở môi trường test/dev localhost
          if (
            originUrl !== configuredUrl &&
            !originUrl.includes('localhost') &&
            !originUrl.includes('127.0.0.1')
          ) {
            throw new ForbiddenException('Yêu cầu không hợp lệ từ nguồn gốc không tin cậy (CSRF check)');
          }
        } catch {
          // If URL parsing fails, ignore or check directly
        }
      }
    }

    if (isPublic) {
      return true;
    }

    return super.canActivate(context);
  }
}
