import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class RegisterDto {
  @IsEmail({}, { message: 'Please provide a valid email account' })
  email: string;

  @IsNotEmpty({ message: 'Name is required please provide name.' })
  @IsString({ message: 'Name must be a string.' })
  @MinLength(3, { message: 'Name should not be less than 3 characters long.' })
  @MaxLength(25, { message: 'Name should not be more 25 characters long.' })
  name: string;

  @IsNotEmpty({
    message: 'Password is required please provide a strong password',
  })
  @MinLength(8, { message: 'Password can not be less than 8 character' })
  password: string;
}
