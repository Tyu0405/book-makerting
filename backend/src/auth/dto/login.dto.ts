import { IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

export class LoginDto {
  @ApiProperty({ example: 'admin', required: false })
  @Transform(({ value }: { value: string }) => value?.trim())
  @IsOptional()
  @IsString({ message: 'Tên đăng nhập hoặc email phải là chuỗi' })
  username?: string;

  @ApiProperty({ example: 'admin@bookmarketing.local', required: false })
  @Transform(({ value }: { value: string }) => value?.trim())
  @IsOptional()
  @IsString()
  email?: string;

  @ApiProperty({ example: '123' })
  @IsString({ message: 'Mật khẩu phải là chuỗi ký tự' })
  @IsNotEmpty({ message: 'Vui lòng nhập mật khẩu' })
  @MinLength(3, { message: 'Mật khẩu tối thiểu 3 ký tự' })
  password!: string;
}
