import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { BooksService } from './books.service';
import { BookQueryDto } from './dto/book.dto';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('Books')
@Controller('books')
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Lấy danh sách sách công khai (chỉ sách PUBLISHED)' })
  @ApiResponse({ status: 200, description: 'Danh sách sách phân trang (không chứa affiliateUrl)' })
  findPublic(@Query() query: BookQueryDto) {
    return this.booksService.findPublic(query);
  }

  @Public()
  @Get(':slug')
  @ApiOperation({ summary: 'Xem chi tiết sách theo slug' })
  @ApiResponse({ status: 200, description: 'Chi tiết sách kèm 4 sách cùng danh mục liên quan' })
  @ApiResponse({ status: 404, description: 'Sách không tồn tại hoặc chưa xuất bản' })
  findBySlug(@Param('slug') slug: string) {
    return this.booksService.findBySlugPublic(slug);
  }
}
