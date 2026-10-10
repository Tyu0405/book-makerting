import {
  IsNotEmpty,
  IsString,
  MaxLength,
  IsOptional,
  IsIn,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';

export class CreateArticleDto {
  @ApiProperty({ example: '5 Bước Xây Dựng Tư Duy Phát Triển Trong Kỷ Nguyên AI' })
  @Transform(({ value }: { value: string }) => value?.trim())
  @IsString()
  @IsNotEmpty({ message: 'Tiêu đề bài viết không được để trống' })
  @MaxLength(255)
  title!: string;

  @ApiPropertyOptional({ example: '5-buoc-xay-dung-tu-duy-phat-trien' })
  @IsOptional()
  @Transform(({ value }: { value: string }) => value?.trim())
  @IsString()
  @MaxLength(200)
  slug?: string;

  @ApiPropertyOptional({ example: 'Tóm tắt bài viết' })
  @IsOptional()
  @Transform(({ value }: { value: string }) => value?.trim())
  @IsString()
  @MaxLength(500)
  excerpt?: string;

  @ApiProperty({ example: '/placeholders/blog-1.svg' })
  @IsString()
  @IsNotEmpty({ message: 'Ảnh đại diện bài viết không được để trống' })
  @MaxLength(500)
  thumbnail!: string;

  @ApiProperty({ example: '<h2>Nội dung bài viết</h2><p>Chi tiết...</p>' })
  @IsString()
  @IsNotEmpty({ message: 'Nội dung bài viết không được để trống' })
  content!: string;

  @ApiPropertyOptional({ enum: ['DRAFT', 'PUBLISHED'], default: 'DRAFT' })
  @IsOptional()
  @IsIn(['DRAFT', 'PUBLISHED'])
  status?: string = 'DRAFT';

  @ApiPropertyOptional()
  @IsOptional()
  publishedAt?: Date | string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(200)
  metaTitle?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(320)
  metaDescription?: string;
}

export class UpdateArticleDto {
  @ApiPropertyOptional()
  @IsOptional()
  @Transform(({ value }: { value: string }) => value?.trim())
  @IsString()
  @MaxLength(255)
  title?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(({ value }: { value: string }) => value?.trim())
  @IsString()
  @MaxLength(200)
  slug?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(({ value }: { value: string }) => value?.trim())
  @IsString()
  @MaxLength(500)
  excerpt?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  thumbnail?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  content?: string;

  @ApiPropertyOptional({ enum: ['DRAFT', 'PUBLISHED'] })
  @IsOptional()
  @IsIn(['DRAFT', 'PUBLISHED'])
  status?: string;

  @ApiPropertyOptional()
  @IsOptional()
  publishedAt?: Date | string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(200)
  metaTitle?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(320)
  metaDescription?: string;
}

export class ArticleQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Tìm kiếm theo tiêu đề' })
  @IsOptional()
  @IsString()
  q?: string;
}

export class ArticleAdminQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  q?: string;

  @ApiPropertyOptional({ enum: ['ALL', 'DRAFT', 'PUBLISHED'] })
  @IsOptional()
  @IsString()
  status?: string;
}
