import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto, UpdateUserDto } from './dto/user.dto';

const userSelect = {
  id: true,
  email: true,
  fullName: true,
  roleId: true,
  isActive: true,
  lastLoginAt: true,
  createdAt: true,
  updatedAt: true,
  role: {
    select: {
      id: true,
      name: true,
      description: true,
    },
  },
};

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.user.findMany({
      select: userSelect,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: userSelect,
    });
    if (!user) {
      throw new NotFoundException('Không tìm thấy người dùng');
    }
    return user;
  }

  async create(dto: CreateUserDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existing) {
      throw new ConflictException('Email này đã được sử dụng');
    }

    const roleId = await this.resolveRoleId(dto.roleId, dto.role);
    const passwordHash = await bcrypt.hash(dto.password, 12);
    return this.prisma.user.create({
      data: {
        email: dto.email,
        passwordHash,
        fullName: dto.fullName,
        roleId,
        isActive: dto.isActive ?? true,
      },
      select: userSelect,
    });
  }

  /**
   * Chấp nhận cả `roleId` lẫn tên role (`role`) — frontend gửi tên role
   * ('ADMIN' | 'MARKETING') vì không có endpoint liệt kê role để lấy ID.
   * Tra ID từ bảng Roles, không hardcode.
   */
  private async resolveRoleId(
    roleId?: number,
    roleName?: 'ADMIN' | 'MARKETING',
  ): Promise<number> {
    if (typeof roleId === 'number') return roleId;
    if (roleName) {
      const role = await this.prisma.role.findUnique({
        where: { name: roleName },
      });
      if (!role) {
        throw new BadRequestException(`Vai trò "${roleName}" không tồn tại`);
      }
      return role.id;
    }
    throw new BadRequestException('Cần cung cấp vai trò (roleId hoặc role)');
  }

  async update(id: string, dto: UpdateUserDto, currentUserId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: { role: true },
    });

    if (!user) {
      throw new NotFoundException('Không tìm thấy người dùng');
    }

    // Không cho tự vô hiệu hóa chính mình
    if (id.toLowerCase() === currentUserId.toLowerCase() && dto.isActive === false) {
      throw new BadRequestException('Không thể tự vô hiệu hóa tài khoản của chính mình');
    }

    const newRoleId =
      dto.roleId ??
      (dto.role ? await this.resolveRoleId(undefined, dto.role) : undefined);

    // Kiểm tra nếu là ADMIN cuối cùng mà bị hạ quyền hoặc vô hiệu hóa
    if (user.role.name === 'ADMIN') {
      const adminCount = await this.prisma.user.count({
        where: { role: { name: 'ADMIN' }, isActive: true },
      });
      if (adminCount <= 1) {
        if (dto.isActive === false) {
          throw new BadRequestException('Không thể vô hiệu hóa quản trị viên cuối cùng');
        }
        if (newRoleId && newRoleId !== user.roleId) {
          throw new BadRequestException('Không thể thay đổi vai trò của quản trị viên cuối cùng');
        }
      }
    }

    const data: Record<string, unknown> = {};
    if (dto.fullName) data.fullName = dto.fullName;
    if (typeof dto.isActive === 'boolean') data.isActive = dto.isActive;
    if (newRoleId) data.roleId = newRoleId;
    if (dto.password) {
      data.passwordHash = await bcrypt.hash(dto.password, 12);
    }

    return this.prisma.user.update({
      where: { id },
      data,
      select: userSelect,
    });
  }

  async remove(id: string, currentUserId: string) {
    if (id.toLowerCase() === currentUserId.toLowerCase()) {
      throw new BadRequestException('Không thể tự xóa tài khoản của chính mình');
    }

    const user = await this.prisma.user.findUnique({
      where: { id },
      include: { role: true },
    });

    if (!user) {
      throw new NotFoundException('Không tìm thấy người dùng');
    }

    if (user.role.name === 'ADMIN') {
      const adminCount = await this.prisma.user.count({
        where: { role: { name: 'ADMIN' } },
      });
      if (adminCount <= 1) {
        throw new BadRequestException('Không thể xóa quản trị viên cuối cùng trong hệ thống');
      }
    }

    await this.prisma.user.delete({ where: { id } });
    return { ok: true, message: 'Đã xóa người dùng thành công' };
  }
}
