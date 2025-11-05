// /* eslint-disable @typescript-eslint/no-unsafe-call */
// /* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Post } from './entities/post.entity';
import { Repository } from 'typeorm';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { User, UserRole } from 'src/auth/entities/user.entity';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import { FindPostsQueryDto } from './dto/find-posts-query.dto';
import { PaginationReponse } from 'src/common/interfaces/paginated-response.interface';

@Injectable()
export class PostsService {
  private postListCacheKeys: Set<string> = new Set();
  //This commented codes below are static data
  // private posts: Post[] = [
  //   {
  //     id: 1,
  //     title: 'First Post',
  //     content: 'This is the content of the first post.',
  //     authorName: 'John Doe',
  //     createdAt: new Date(),
  //   },
  //   {
  //     id: 2,
  //     title: 'Second Post',
  //     content: 'This is the content of the second post.',
  //     authorName: 'Jane Smith',
  //     createdAt: new Date(),
  //   },
  // ];

  constructor(
    @InjectRepository(Post)
    private postsRepository: Repository<Post>,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  private generatePostsListCacheKeys(query: FindPostsQueryDto): string {
    const { page = 1, limit = 10, title } = query;
    return `posts_list_page${page}_limit${limit}_title${title || 'all'}`;
  }

  async findAll(query: FindPostsQueryDto): Promise<PaginationReponse<Post>> {
    const cacheKey = this.generatePostsListCacheKeys(query);
    this.postListCacheKeys.add(cacheKey);

    const getCachedData =
      await this.cacheManager.get<PaginationReponse<Post>>(cacheKey);

    if (getCachedData) {
      console.log(
        `Cache Hit --------> Returning post list from cache ${cacheKey}`,
      );
      return getCachedData;
    }
    console.log(
      `Cache Miss --------> Returning post list from database ${cacheKey}`,
    );

    const { page = 1, limit = 10, title } = query;

    const skip = (page - 1) * limit;

    const queryBuilder = this.postsRepository
      .createQueryBuilder('post')
      .leftJoinAndSelect('post.authorName', 'authorName')
      .orderBy('post.createdDate', 'DESC')
      .skip(skip)
      .take(limit);

    if (title) {
      queryBuilder.andWhere('post.title ILIKE :title', { title: `${title}%` });
    }

    const [items, totalItems] = await queryBuilder.getManyAndCount();

    const totalPages = Math.ceil(totalItems / limit);

    const responseResult = {
      items,
      meta: {
        currentPage: page,
        itemsPerPage: limit,
        totalItems,
        totalPages,
        hasPreviousPage: page > 1,
        hasNextPage: page < totalPages,
      },
    };
    await this.cacheManager.set(cacheKey, responseResult, 30000);
    return responseResult;
  }

  async findOne(id: number): Promise<Post> {
    const cacheKey = `post_${id}`;
    const cachePost = await this.cacheManager.get<Post>(cacheKey);

    if (cachePost) {
      console.log(`Cache Hit ------> Returning post from Cache ${cacheKey}`);
      return cachePost;
    }

    console.log(`Cache Miss --------> Returning post from DB`);

    const singlePost = await this.postsRepository.findOne({
      where: { id },
      relations: ['authorName'],
    });

    if (!singlePost) {
      throw new NotFoundException(`Post with ID ${id} is not found`);
    }

    //store the post to cache
    await this.cacheManager.set(cacheKey, singlePost, 30000);

    return singlePost;
  }

  async create(createPostData: CreatePostDto, authorName: User): Promise<Post> {
    const newlyCreatedPost = this.postsRepository.create({
      title: createPostData.title,
      content: createPostData.content,
      authorName,
    });

    // invalidate the existing cache

    await this.invalidateAllExistingListCaches();
    return this.postsRepository.save(newlyCreatedPost);
  }

  async update(
    id: number,
    updatePostData: UpdatePostDto,
    _user: User,
  ): Promise<Post> {
    const findPostToUpdate = await this.findOne(id);

    if (
      findPostToUpdate.authorName.id !== _user.id &&
      _user.role !== UserRole.ADMIN
    ) {
      throw new ForbiddenException('You can only update your posts');
    }

    if (updatePostData.title) {
      findPostToUpdate.title = updatePostData.title;
    }

    if (updatePostData.content) {
      findPostToUpdate.content = updatePostData.content;
    }

    const updatedPost = await this.postsRepository.save(findPostToUpdate);

    await this.cacheManager.del(`post_${id}`);

    await this.invalidateAllExistingListCaches();

    return updatedPost;
  }

  async remove(id: number): Promise<void> {
    const findPostToDelete = await this.findOne(id);

    await this.postsRepository.remove(findPostToDelete);

    await this.cacheManager.del(`post_${id}`);

    await this.invalidateAllExistingListCaches();
  }

  //WE NO LONGER NEED THE CODES BELOW
  // private getNextId(): number {
  //   return this.posts.length > 0
  //     ? Math.max(...this.posts.map((post) => post.id)) + 1
  //     : 1;
  // }

  private async invalidateAllExistingListCaches(): Promise<void> {
    console.log(
      `Invalidating ${this.postListCacheKeys.size} list cache entries`,
    );
    for (const key of this.postListCacheKeys) {
      await this.cacheManager.del(key);
    }
    this.postListCacheKeys.clear();
  }
}
