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
    // Nếu có header Origin, phải khớp ĐÚNG origin của SITE_URL cấu hình.
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method)) {
      const origin = request.headers['origin'];
      const siteUrl = this.configService.get<string>('SITE_URL');
      if (origin && siteUrl) {
        let parsedOrigin: URL | null = null;
        try {
          parsedOrigin = new URL(origin as string);
        } catch {
          parsedOrigin = null; // Origin không parse được -> giữ hành vi cũ: bỏ qua
        }

        if (parsedOrigin) {
          let configuredOrigin: string | null = null;
          try {
            configuredOrigin = new URL(siteUrl).origin;
          } catch {
            configuredOrigin = null;
          }

          // Cùng origin với Host của chính request = hợp lệ. Cách này đúng bản chất
          // CSRF và không chặn nhầm khi người dùng vào bằng www.* hay bằng IP
          // (SITE_URL chỉ có thể ghi 1 giá trị).
          const requestHost = request.headers['host'];
          const sameOrigin =
            !!requestHost && parsedOrigin.host === requestHost;

          const isDev =
            this.configService.get<string>('NODE_ENV') !== 'production';
          const isLoopbackOrigin =
            parsedOrigin.hostname === 'localhost' ||
            parsedOrigin.hostname === '127.0.0.1' ||
            parsedOrigin.hostname === '::1';

          const isAllowed =
            sameOrigin ||
            parsedOrigin.origin === configuredOrigin ||
            (isDev && isLoopbackOrigin);

          // Ném ra NGOÀI khối try/catch: trước đây ForbiddenException bị chính
          // catch{} nuốt mất nên kiểm tra CSRF chưa từng có tác dụng.
          if (!isAllowed) {
            throw new ForbiddenException(
              'Yêu cầu không hợp lệ từ nguồn gốc không tin cậy (CSRF check)',
            );
          }
        }
      }
    }

    if (isPublic) {
      return true;
    }

    return super.canActivate(context);
  }
}
