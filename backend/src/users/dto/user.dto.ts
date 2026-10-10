import { IsEmail, IsNotEmpty, IsString, MinLength, IsInt, IsOptional, IsBoolean, IsIn } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

export class CreateUserDto {
  @ApiProperty({ example: 'marketing@bookmarketing.local' })
  @Transform(({ value }: { value: string }) => value?.trim())
  @IsEmail({}, { message: 'Email không hợp lệ' })
  @IsNotEmpty({ message: 'Email không được để trống' })
  email!: string;

  @ApiProperty({ example: 'Admin123456!' })
  @IsString()
  @IsNotEmpty()
  @MinLength(10, { message: 'Mật khẩu tối thiểu 10 ký tự' })
  password!: string;

  @ApiProperty({ example: 'Nguyễn Văn A' })
  @Transform(({ value }: { value: string }) => value?.trim())
  @IsString()
  @IsNotEmpty({ message: 'Họ tên không được để trống' })
  fullName!: string;

  @ApiPropertyOptional({
    example: 2,
    description: 'ID vai trò (1=ADMIN, 2=MARKETING). Có thể dùng `role` thay thế.',
  })
  @IsOptional()
  @IsInt()
  roleId?: number;

  @ApiPropertyOptional({ example: 'MARKETING', enum: ['ADMIN', 'MARKETING'] })
  @IsOptional()
  @IsIn(['ADMIN', 'MARKETING'], {
    message: 'Vai trò không hợp lệ (chỉ ADMIN hoặc MARKETING)',
  })
  role?: 'ADMIN' | 'MARKETING';

  @ApiPropertyOptional({ example: true, default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateUserDto {
  @ApiPropertyOptional({ example: 'Nguyễn Văn B' })
  @IsOptional()
  @Transform(({ value }: { value: string }) => value?.trim())
  @IsString()
  fullName?: string;

  @ApiPropertyOptional({ example: 'NewSecretPass10!' })
  @IsOptional()
  @IsString()
  @MinLength(10, { message: 'Mật khẩu mới tối thiểu 10 ký tự' })
  password?: string;

  @ApiPropertyOptional({ example: 2 })
  @IsOptional()
  @IsInt()
  roleId?: number;

  @ApiPropertyOptional({ example: 'MARKETING', enum: ['ADMIN', 'MARKETING'] })
  @IsOptional()
  @IsIn(['ADMIN', 'MARKETING'], {
    message: 'Vai trò không hợp lệ (chỉ ADMIN hoặc MARKETING)',
  })
  role?: 'ADMIN' | 'MARKETING';

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
