import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Request } from 'express';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);

  //context => contains request and response object
  //control => route handler executes
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest<Request>();
    // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-unsafe-assignment
    const { method, url, body, query, params } = request;
    const userAgent = request.get('user-agent') || 'unknown';
    const user = request.user as { id?: string } | undefined;
    const userId: string = user?.id ?? 'unauthenticated';

    this.logger.log(
      `[${method} ${url} - User ${userId} - User-Agent ${userAgent}]`,
    );

    const startTime = Date.now();
    //tap => operator that allows us to perform side effects
    return next.handle().pipe(
      tap({
        next: (data) => {
          const endTime = Date.now();
          const duration = endTime - startTime;

          this.logger.log(
            `[${method} ${url} - ${duration}ms - Response size - ${JSON.stringify(data)?.length || 0} bytes]`,
          );
        },
        error: (error) => {
          const endTime = Date.now();
          const duration = endTime - startTime;
          this.logger.log(
            // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
            `[${method} ${url} - ${duration}ms ${error.message}]`,
          );
        },
      }),
    );
  }
}
