import {
  Controller,
  Param,
  ParseIntPipe,
  // Query,
  Get,
  HttpCode,
  HttpStatus,
  Body,
  Post,
  Put,
  Delete,
  UsePipes,
  ValidationPipe,
  UseGuards,
  Query,
} from '@nestjs/common';

import { PostsService } from './posts.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { PostExistPipe } from './pipes/post-exists.pipe';
import { Post as PostEntity } from './entities/post.entity';
import { JwtAuthGuard } from 'src/auth/dto/guards/jwt-auth.guard';
import { CurrentUser } from 'src/auth/decorators/current-user.decorators';
import { Roles } from 'src/auth/decorators/roles.decorators';
import { UserRole } from 'src/auth/entities/user.entity';
import { RolesGuard } from 'src/auth/dto/guards/roles-guard';
import { FindPostsQueryDto } from './dto/find-posts-query.dto';
import { PaginationReponse } from 'src/common/interfaces/paginated-response.interface';

@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Get()
  async findAll(
    @Query() query: FindPostsQueryDto,
  ): Promise<PaginationReponse<PostEntity>> {
    return this.postsService.findAll(query);
  }

  @Get(':id')
  async findOne(
    @Param('id', ParseIntPipe, PostExistPipe)
    id: number,
  ): Promise<PostEntity> {
    return this.postsService.findOne(id);
  }

  // @Post()
  // @HttpCode(HttpStatus.CREATED)
  // create(
  //   @Body()
  //   createPostData: CreatePostDto,
  // ): PostInterface {
  //   return this.postsService.create(createPostData);
  // }

  @UseGuards(JwtAuthGuard)
  @Post('')
  @HttpCode(HttpStatus.CREATED)
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  )
  async create(
    @Body() createPostData: CreatePostDto,
    @CurrentUser() user: any,
  ): Promise<PostEntity> {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    return this.postsService.create(createPostData, user);
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id')
  @HttpCode(HttpStatus.OK)
  async update(
    @Param('id', ParseIntPipe, PostExistPipe) id: number,
    @Body() updatePostData: UpdatePostDto,
    @CurrentUser() user: any,
  ): Promise<PostEntity> {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    return this.postsService.update(id, updatePostData, user);
  }

  @Roles(UserRole.ADMIN)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param('id', ParseIntPipe, PostExistPipe)
    id: number,
  ): Promise<void> {
    await this.postsService.remove(id);
  }
}
