import { NextResponse, type NextRequest } from 'next/server';

/**
 * Origin nhìn từ phía client. Next.js bind trên 127.0.0.1 nên `request.url`
 * trả về "http://localhost:3000" — dùng host thật do proxy gửi tới thay vì
 * giá trị nội bộ đó (nginx set Host + X-Forwarded-Host/Proto).
 */
function clientOrigin(request: NextRequest): string {
  const host =
    request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  if (!host) return request.nextUrl.origin;
  const proto =
    request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim() ||
    request.nextUrl.protocol.replace(':', '') ||
    'http';
  return `${proto}://${host}`;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Bảo vệ route /admin/* ngoại trừ /admin/login
  if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
    const token = request.cookies.get('bm_token')?.value;

    if (!token) {
      return NextResponse.redirect(
        new URL('/admin/login', clientOrigin(request)),
      );
    }
  }

  // Nếu đã đăng nhập mà vào lại /admin/login thì chuyển sang dashboard /admin
  if (pathname === '/admin/login') {
    const token = request.cookies.get('bm_token')?.value;
    if (token) {
      return NextResponse.redirect(new URL('/admin', clientOrigin(request)));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};
