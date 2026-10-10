import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ArticlesService } from './articles.service';
import { ArticleQueryDto } from './dto/article.dto';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('Articles')
@Controller('articles')
export class ArticlesController {
  constructor(private readonly articlesService: ArticlesService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Lấy danh sách bài viết đã xuất bản' })
  findPublic(@Query() query: ArticleQueryDto) {
    return this.articlesService.findPublic(query);
  }

  @Public()
  @Get(':slug')
  @ApiOperation({ summary: 'Xem chi tiết bài viết đã xuất bản theo slug' })
  @ApiResponse({ status: 200, description: 'Chi tiết bài viết' })
  @ApiResponse({ status: 404, description: 'Không tìm thấy bài viết' })
  findBySlug(@Param('slug') slug: string) {
    return this.articlesService.findBySlugPublic(slug);
  }
}
