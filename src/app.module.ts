import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { HelloModule } from './hello/hello.module';
import { UserModule } from './user/user.module';
import { ConfigModule } from '@nestjs/config';
import { PostsModule } from './posts/posts.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { User } from './auth/entities/user.entity';
import { ThrottlerModule } from '@nestjs/throttler';
import { CacheModule } from '@nestjs/cache-manager';
import { Post } from './posts/entities/post.entity';
import { File } from './file-upload/entities/file.entity';
import { EventsModule } from './events/events.module';
import { LoggerMiddleware } from './common/middleware/logger.middleware';
import { FileUploadModule } from './file-upload/file-upload.module';
import { MailModule } from './mail/mail.module';

// root module -> use all sub modules

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, // global config module or makes configmodule globally available
    }),

    ThrottlerModule.forRoot([
      {
        ttl: 60000, // 1 minute
        limit: 5,
      },
    ]),

    CacheModule.register({
      isGlobal: true,
      ttl: 30000, // 30 seconds
      max: 100, // maximum number of items in cache
    }),

    TypeOrmModule.forRoot({
      type: 'postgres', //ctrl + space to get more databade option
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: 'Wisdom67@',
      database: 'nestjs_tutorial',
      entities: [Post, User, File], //array of entities that you want to register
      synchronize: true, //Only in Development mode
    }),
    HelloModule,
    UserModule,
    PostsModule,
    AuthModule,
    EventsModule,
    FileUploadModule,
    MailModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    //apply the middleware for all the routes
    consumer.apply(LoggerMiddleware).forRoutes('*');
  }
}
