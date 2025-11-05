import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User, UserRole } from './entities/user.entity';
import { Repository } from 'typeorm';
import { RegisterDto } from './dto/register.dto';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dto/login.dto';
import { JwtService } from '@nestjs/jwt';
import { UserEventsService } from 'src/events/user-events.service';
import * as crypto from 'crypto';
import { MailService } from 'src/mail/mail.service';

interface AccessTokenPayload {
  sub: number;
  email: string;
  role: string;
  iat?: number;
  exp?: number;
}

interface RefreshTokenPayload {
  sub: number;
  iat?: number;
  exp?: number;
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private jwtService: JwtService,
    private readonly userEventService: UserEventsService,
    private readonly mailService: MailService,
  ) {}

  async register(registerDto: RegisterDto) {
    const existingUser = await this.usersRepository.findOne({
      where: { email: registerDto.email },
    });
    if (existingUser) {
      throw new ConflictException(
        'Email already taken. Please try with a different email',
      );
    }

    const hashedPassword = await this.hashPassword(registerDto.password);

    //Generate a verification token
    const token = crypto.randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + 60 * 60 * 100);

    const newlyCreatedUser = this.usersRepository.create({
      email: registerDto.email,
      name: registerDto.name,
      password: hashedPassword,
      role: UserRole.USER,
      isVerified: false,
      verificationToken: token,
      verificationTokenExpires: expires,
    });
    const savedUser = await this.usersRepository.save(newlyCreatedUser);

    //Generate verification link
    const verifyLink = `${process.env.BASE_URL}/auth/verify/${token}`;

    //Send the email
    await this.mailService.sendVerificationEmail(savedUser.email, verifyLink);

    // Emit the user registered event
    this.userEventService.emitUserRegistered(newlyCreatedUser);

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: _password, ...result } = savedUser;
    return {
      user: result,
      message:
        'Registration successful. Please check your email to verify your account',
    };
  }

  async createAdmin(registerDto: RegisterDto) {
    const existingAdmin = await this.usersRepository.findOne({
      where: { email: registerDto.email },
    });
    if (existingAdmin) {
      throw new ConflictException(
        'Email already taken. Please try with a different email',
      );
    }

    const hashedPassword = await this.hashPassword(registerDto.password);

    const newlyCreatedAdmin = this.usersRepository.create({
      email: registerDto.email,
      name: registerDto.name,
      password: hashedPassword,
      role: UserRole.ADMIN,
    });
    const savedAdmin = await this.usersRepository.save(newlyCreatedAdmin);

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: _password, ...result } = savedAdmin;
    return {
      user: result,
      message: 'Admin user created successfull! Please login to continue',
    };
  }

  async login(loginDto: LoginDto) {
    const user = await this.usersRepository.findOne({
      where: { email: loginDto.email },
    });
    if (
      !user ||
      !(await this.verifyPassword(loginDto.password, user.password))
    ) {
      throw new UnauthorizedException(
        'Invalid login credentials or account does not esist',
      );
    }

    //Generate the tokens
    const tokens = this.generateTokens(user);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...result } = user;
    return {
      user: result,
      ...tokens,
    };
  }

  async refreshToken(refreshToken: string) {
    try {
      const payload = this.jwtService.verify<RefreshTokenPayload>(
        refreshToken,
        {
          secret: 'refresh_secret',
        },
      );
      const user = await this.usersRepository.findOne({
        where: { id: payload.sub },
      });

      if (!user) {
        throw new UnauthorizedException('Invalid token');
      }

      const accessToken = this.generateAccessToken(user);

      return { accessToken };
    } catch (error: unknown) {
      if (error instanceof Error) {
        console.error('Token verification failed:', error.message);
      }
      throw new UnauthorizedException('Invalid token!');
    }
  }

  //Email Verification
  // async sendVerificationEmail(user: User) {
  //   const token = crypto.randomBytes(32).toString('hex');
  //   user.verificationToken = token;
  //   user.verificationTokenExpires = new Date(Date.now() + 3600000);
  //   await this.usersRepository.save(user);

  //   const link = `${process.env.Base_URL}/auth/verify/${token}`;
  //   await this.mailService.sendVerificationEmail(user.email, link);
  // }

  //Verify Email Method
  async verifyEmail(token: string) {
    const user = await this.usersRepository.findOne({
      where: { verificationToken: token },
    });
    if (
      !user ||
      !user.verificationTokenExpires ||
      user.verificationTokenExpires < new Date()
    ) {
      throw new BadRequestException('Inavlid or expired token');
    }

    user.isVerified = true;
    user.verificationToken = null;
    user.verificationTokenExpires = null;
    await this.usersRepository.save(user);
    return { message: 'Email verified successfully, You can now log in' };
  }

  //Forgot Passeord
  async forgotPassword(email: string) {
    const user = await this.usersRepository.findOne({
      where: { email },
    });
    if (!user) {
      throw new NotFoundException('User with given email does not exist');
    }
    const token = crypto.randomBytes(32).toString('hex');
    user.resetToken = token;
    user.resetTokenExpires = new Date(Date.now() + 3600000);
    await this.usersRepository.save(user);

    const resetLink = `${process.env.Base_URL}/auth/reset-password/${token}`;
    await this.mailService.sendPasswordResetEmail(user.email, resetLink);
    return { message: 'Password reset link sent to email successfully' };
  }

  //Reset Password
  async resetPassword(token: string, newPassword: string) {
    const user = await this.usersRepository.findOne({
      where: { resetToken: token },
    });
    if (
      !user ||
      !user.resetTokenExpires ||
      user.resetTokenExpires < new Date()
    ) {
      throw new BadRequestException('Invalid or expired token');
    }

    user.password = await this.hashPassword(newPassword);
    user.resetToken = null;
    user.resetTokenExpires = null;
    await this.usersRepository.save(user);
    return { message: 'Password reset successfully' };
  }

  //Find the current user by ID
  async getUserById(userId: number): Promise<Omit<User, 'password'>> {
    const user = await this.usersRepository.findOne({
      where: { id: userId },
    });
    if (!user) {
      throw new UnauthorizedException('User not found!');
    }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...result } = user;
    return result;
  }

  private async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 10);
  }

  private async verifyPassword(
    plainPassword: string,
    hashedPassword: string,
  ): Promise<boolean> {
    return bcrypt.compare(plainPassword, hashedPassword);
  }

  private generateTokens(user: User) {
    return {
      accessToken: this.generateAccessToken(user),
      refeshToken: this.generateRefreshToken(user),
    };
  }

  private generateAccessToken(user: User): string {
    //email, sub(id), role(if user is USER or ADMIN) RBAC
    const payload: AccessTokenPayload = {
      email: user.email,
      sub: user.id,
      role: user.role,
    };
    return this.jwtService.sign(payload, {
      secret: 'jwt_secret',
      expiresIn: '5m',
    });
  }

  private generateRefreshToken(user: User): string {
    const payload: RefreshTokenPayload = {
      sub: user.id,
    };
    return this.jwtService.sign(payload, {
      secret: 'refresh_secret',
      expiresIn: '7d',
    });
  }
}
