import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from 'src/auth/decorators/roles.decorators';
import { UserRole, User } from 'src/auth/entities/user.entity';
import { Request } from 'express';

// import { Observable } from 'rxjs';

@Injectable()
export class RolesGuard implements CanActivate {
  //Reflector -> utility that will help access metadata
  constructor(private reflector: Reflector) {}

  // next method -> router.post ('/', A, B, C, handler )

  canActivate(context: ExecutionContext): boolean {
    //retrive the roles metadata set by the roles decorator

    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(
      ROLES_KEY,
      [
        context.getHandler(), //method level metadata
        context.getClass(), //class level metadata
      ],
    );
    if (!requiredRoles) {
      return true;
    }

    const { user } = context
      .switchToHttp()
      .getRequest<Request & { user: User }>();

    if (!user) {
      throw new ForbiddenException('User not authenticated');
    }
    const hasRequiredRole = requiredRoles.some((role) => user.role === role);
    if (!hasRequiredRole) {
      throw new ForbiddenException('Insufficient permission');
    }
    return true;
  }
}
