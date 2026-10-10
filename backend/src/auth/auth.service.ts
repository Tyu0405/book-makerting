import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async login(loginDto: LoginDto) {
    const rawIdentifier = (loginDto.username || loginDto.email || '').trim();
    const { password } = loginDto;

    // Cho phép nhập username "admin", "marketing" hoặc email đầy đủ
    let searchEmail = rawIdentifier;
    if (rawIdentifier.toLowerCase() === 'admin') {
      searchEmail = 'admin@bookmarketing.local';
    } else if (rawIdentifier.toLowerCase() === 'marketing') {
      searchEmail = 'marketing@bookmarketing.local';
    }

    // Tìm kiếm theo email hoặc searchEmail
    let user = await this.prisma.user.findFirst({
      where: {
        OR: [
          { email: searchEmail },
          { email: rawIdentifier },
          { fullName: rawIdentifier },
        ],
      },
      include: { role: true },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Email hoặc mật khẩu không chính xác');
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedException('Email hoặc mật khẩu không chính xác');
    }

    // Update lastLoginAt
    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const payload = { sub: user.id, role: user.role.name };
    const token = this.jwtService.sign(payload);

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role.name,
      },
    };
  }

  getCookieOptions() {
    const isSecure = this.configService.get<string>('COOKIE_SECURE') === 'true';
    return {
      httpOnly: true,
      secure: isSecure,
      sameSite: 'lax' as const,
      path: '/',
      maxAge: 8 * 60 * 60 * 1000, // 8 hours
    };
  }
}
