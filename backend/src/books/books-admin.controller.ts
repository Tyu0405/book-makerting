import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { BooksService } from './books.service';
import {
  CreateBookDto,
  UpdateBookDto,
  BookAdminQueryDto,
} from './dto/book.dto';

@ApiTags('Admin Books')
@Controller('admin/books')
export class BooksAdminController {
  constructor(private readonly booksService: BooksService) {}

  @Get()
  @ApiOperation({ summary: 'Lấy danh sách sách quản trị' })
  findAll(@Query() query: BookAdminQueryDto) {
    return this.booksService.findAllAdmin(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Xem chi tiết sách để chỉnh sửa (kèm links và images)' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.booksService.findOneAdmin(id);
  }

  @Post()
  @ApiOperation({ summary: 'Tạo mới cuốn sách' })
  create(@Body() dto: CreateBookDto) {
    return this.booksService.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật cuốn sách (thay thế toàn bộ links và images nếu được gửi)' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBookDto,
  ) {
    return this.booksService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Xóa sách' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.booksService.remove(id);
  }
}
