import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MaxLength,
  IsOptional,
  IsBoolean,
  Matches,
  IsIn,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';

export class CreateLeadDto {
  @ApiProperty({ example: 'Nguyễn Văn A' })
  @Transform(({ value }: { value: string }) => value?.trim())
  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập họ và tên' })
  @MaxLength(100)
  fullName!: string;

  @ApiProperty({ example: 'nguyenvana@gmail.com' })
  @Transform(({ value }: { value: string }) => value?.trim())
  @IsEmail({}, { message: 'Email không hợp lệ' })
  @IsNotEmpty({ message: 'Vui lòng nhập email' })
  @MaxLength(255)
  email!: string;

  @ApiPropertyOptional({ example: '0901234567' })
  @IsOptional()
  @Matches(/^(\+?84|0)\d{9,10}$/, { message: 'Số điện thoại không đúng định dạng Việt Nam' })
  phoneNumber?: string;

  @ApiPropertyOptional({ example: 'Tôi muốn tư vấn về cuốn sách này' })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  note?: string;

  @ApiProperty({ example: true, description: 'Đồng ý xử lý dữ liệu cá nhân' })
  @IsBoolean()
  consent!: boolean;

  @ApiPropertyOptional({ example: '/sach/tam-ly-hoc-thanh-cong' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  source?: string;

  @ApiPropertyOptional({ example: 'tam-ly-hoc-thanh-cong' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  bookSlug?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  utmSource?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  utmMedium?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  utmCampaign?: string;

  // Honeypot field: phải để trống. Nếu có giá trị thì là bot.
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  website?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  turnstileToken?: string;
}

export class UpdateLeadStatusDto {
  @ApiProperty({ enum: ['NEW', 'CONTACTED', 'CLOSED'] })
  @IsNotEmpty()
  @IsIn(['NEW', 'CONTACTED', 'CLOSED'], { message: 'Trạng thái chỉ có thể là NEW, CONTACTED hoặc CLOSED' })
  status!: string;
}

export class LeadAdminQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Tìm theo tên, email hoặc số điện thoại' })
  @IsOptional()
  @IsString()
  q?: string;

  @ApiPropertyOptional({ enum: ['ALL', 'NEW', 'CONTACTED', 'CLOSED'] })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({ description: 'Từ ngày (YYYY-MM-DD)' })
  @IsOptional()
  @IsString()
  from?: string;

  @ApiPropertyOptional({ description: 'Đến ngày (YYYY-MM-DD)' })
  @IsOptional()
  @IsString()
  to?: string;
}
