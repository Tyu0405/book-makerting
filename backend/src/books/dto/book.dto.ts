import {
  IsNotEmpty,
  IsString,
  MaxLength,
  IsOptional,
  IsInt,
  IsBoolean,
  IsIn,
  IsUrl,
  ValidateNested,
  ArrayMaxSize,
  Min,
} from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';

export class BookImageDto {
  @ApiProperty({ example: '/placeholders/page-1.svg' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  url!: string;

  @ApiPropertyOptional({ example: 'Mục lục sách' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  caption?: string;

  @ApiPropertyOptional({ example: 0 })
  @IsOptional()
  @IsInt()
  sortOrder?: number = 0;
}

export class AffiliateLinkDto {
  @ApiProperty({ example: 'Shopee' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  platformName!: string;

  @ApiProperty({ example: 'https://shopee.vn/product/12345/mindset' })
  @IsString()
  @IsNotEmpty()
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true }, { message: 'Link affiliate phải là URL hợp lệ (http/https)' })
  @MaxLength(2000)
  affiliateUrl!: string;

  @ApiPropertyOptional({ example: 145000 })
  @IsOptional()
  @IsInt()
  priceDisplay?: number;

  @ApiPropertyOptional({ example: 0 })
  @IsOptional()
  @IsInt()
  sortOrder?: number = 0;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean = true;
}

export class CreateBookDto {
  @ApiProperty({ example: 'Tâm Lý Học Thành Công' })
  @Transform(({ value }: { value: string }) => value?.trim())
  @IsString()
  @IsNotEmpty({ message: 'Tiêu đề sách không được để trống' })
  @MaxLength(255)
  title!: string;

  @ApiPropertyOptional({ example: 'tam-ly-hoc-thanh-cong' })
  @IsOptional()
  @Transform(({ value }: { value: string }) => value?.trim())
  @IsString()
  @MaxLength(200)
  slug?: string;

  @ApiProperty({ example: 'Carol S. Dweck' })
  @Transform(({ value }: { value: string }) => value?.trim())
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  author!: string;

  @ApiPropertyOptional({ example: 'NXB Trẻ' })
  @IsOptional()
  @IsString()
  @MaxLength(150)
  publisher?: string;

  @ApiPropertyOptional({ example: 2023 })
  @IsOptional()
  @IsInt()
  publishYear?: number;

  @ApiPropertyOptional({ example: 420 })
  @IsOptional()
  @IsInt()
  pageCount?: number;

  @ApiPropertyOptional({ example: '978-604-1-20001-1' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  isbn?: string;

  @ApiProperty({ example: '/placeholders/cover-1.svg' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  coverImage!: string;

  @ApiPropertyOptional({ example: '/placeholders/back-cover-1.svg' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  backCoverImage?: string;

  @ApiPropertyOptional({ example: '/models/book.glb' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  model3dUrl?: string;

  @ApiProperty({ example: 'Tóm tắt ngắn gọn về cuốn sách' })
  @Transform(({ value }: { value: string }) => value?.trim())
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  shortDescription!: string;

  @ApiProperty({ example: '<p>Nội dung chi tiết giới thiệu cuốn sách</p>' })
  @IsString()
  @IsNotEmpty()
  description!: string;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean = false;

  @ApiPropertyOptional({ example: 'DRAFT', enum: ['DRAFT', 'PUBLISHED'] })
  @IsOptional()
  @IsIn(['DRAFT', 'PUBLISHED', 'ARCHIVED'], {
    message: 'Trạng thái chỉ có thể là DRAFT, PUBLISHED hoặc ARCHIVED',
  })
  status?: string = 'DRAFT';

  @ApiPropertyOptional()
  @IsOptional()
  publishedAt?: Date | string;

  @ApiPropertyOptional({ example: 'Tiêu đề SEO' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  metaTitle?: string;

  @ApiPropertyOptional({ example: 'Mô tả SEO' })
  @IsOptional()
  @IsString()
  @MaxLength(320)
  metaDescription?: string;

  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  categoryId!: number;

  @ApiPropertyOptional({ type: [BookImageDto] })
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => BookImageDto)
  @ArrayMaxSize(20)
  images?: BookImageDto[];

  @ApiPropertyOptional({ type: [AffiliateLinkDto] })
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => AffiliateLinkDto)
  @ArrayMaxSize(20)
  links?: AffiliateLinkDto[];
}

export class UpdateBookDto {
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
  @MaxLength(150)
  author?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(150)
  publisher?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  publishYear?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  pageCount?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(20)
  isbn?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  coverImage?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  backCoverImage?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  model3dUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(({ value }: { value: string }) => value?.trim())
  @IsString()
  @MaxLength(500)
  shortDescription?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;

  @ApiPropertyOptional({ enum: ['DRAFT', 'PUBLISHED'] })
  @IsOptional()
  @IsIn(['DRAFT', 'PUBLISHED', 'ARCHIVED'])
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

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(1)
  categoryId?: number;

  @ApiPropertyOptional({ type: [BookImageDto] })
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => BookImageDto)
  @ArrayMaxSize(20)
  images?: BookImageDto[];

  @ApiPropertyOptional({ type: [AffiliateLinkDto] })
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => AffiliateLinkDto)
  @ArrayMaxSize(20)
  links?: AffiliateLinkDto[];
}

export class BookQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Slug của danh mục' })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional({ description: 'Từ khóa tìm kiếm theo tên sách hoặc tác giả' })
  @IsOptional()
  @IsString()
  q?: string;

  @ApiPropertyOptional({ description: 'Chỉ lấy sách nổi bật (true)' })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => value === 'true' || value === true)
  @IsBoolean()
  featured?: boolean;

  @ApiPropertyOptional({ enum: ['newest', 'title'], default: 'newest' })
  @IsOptional()
  @IsIn(['newest', 'title'])
  sort?: 'newest' | 'title' = 'newest';
}

export class BookAdminQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  q?: string;

  @ApiPropertyOptional({ enum: ['ALL', 'DRAFT', 'PUBLISHED'] })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({ description: 'Category ID' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  category?: number;
}
