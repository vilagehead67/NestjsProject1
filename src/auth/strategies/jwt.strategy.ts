import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, ExtractJwt } from 'passport-jwt';
import { AuthService } from '../auth.service';

interface JwtPayload {
  sub: number;
  email: string;
  role: string;
}
@Injectable()
export class jwtStrategy extends PassportStrategy(Strategy) {
  constructor(private authService: AuthService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: 'jwt_secret',
    });
  }

  async validate(payload: JwtPayload) {
    try {
      const user = await this.authService.getUserById(payload.sub);
      return {
        id: user.id,
        role: user.role,
        email: user.email,
        name: user.name,
      };
    } catch (error: unknown) {
      if (error instanceof Error) {
        console.error('Token verification failed:', error.message);
      }
      throw new UnauthorizedException('Invalid token!');
    }
  }
}
