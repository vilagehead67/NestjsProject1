import { IsEmail } from 'class-validator';

export class ForgotPasswordDto {
  @IsEmail({}, { message: 'Email is required! Please provide a valid email' })
  email: string;
}
