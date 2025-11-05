import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger, ValidationPipe } from '@nestjs/common';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import * as dotenv from 'dotenv';

// root file -> entry point of your application

async function bootstrap() {
  dotenv.config();
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log', 'debug', 'verbose'],
  });

  //validating incoming request body automatically
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, //strips properties that doesn't have decorators
      forbidNonWhitelisted: true,
      transform: true, // automaticallt transform payloads to be object typed according to their dto classes
      disableErrorMessages: false,
    }),
  );

  app.useGlobalInterceptors(new LoggingInterceptor());
  // env

  // starts a http server

  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
