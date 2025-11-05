import { IsEmail, IsNotEmpty, MinLength } from 'class-validator';

export class LoginDto {
  @IsEmail({}, { message: 'Please provide a valid email account' })
  @IsNotEmpty({ message: 'Email is required please provide an email.' })
  email: string;

  @IsNotEmpty({
    message: 'Password is required please provide a strong password',
  })
  @MinLength(8, { message: 'Password can not be less than 8 character' })
  password: string;
}
