import { Module } from '@nestjs/common';
import { PostsController } from './posts.controller';
import { PostsService } from './posts.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Post } from './entities/post.entity';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  //This will make the post repository available for injection
  imports: [TypeOrmModule.forFeature([Post]), AuthModule], //This is like registering the post entity available for the app (or use in other places)
  controllers: [PostsController],
  providers: [PostsService],
})
export class PostsModule {}
