import { ExecutionContext, Injectable } from '@nestjs/common';
import { ThrottlerException, ThrottlerGuard } from '@nestjs/throttler';
// import { Request } from 'express';

@Injectable()
export class LoginThrottlerGuard extends ThrottlerGuard {
  protected getTracker(req: Record<string, any>): Promise<string> {
    // const req = context.switchToHttp().getRequest<Request>();
    // const body = req.body as { email?: string }
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
    const email = req.body?.email || 'anonymous';
    return Promise.resolve(`login-${email}`);
  }

  //set a limit 5 attempts
  protected getLimit(): Promise<number> {
    return Promise.resolve(5);
  }

  //time window time to 1 min
  protected getTtl(): Promise<number> {
    return Promise.resolve(60000);
  }

  protected throwThrottlingException(
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    _context: ExecutionContext,
  ): Promise<void> {
    //You can customize the response here
    throw new ThrottlerException(
      'Too many login attempts. Please try again after 1 minute.',
    );
  }
}
