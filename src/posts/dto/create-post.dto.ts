import { IsNotEmpty, IsString, MinLength, MaxLength } from 'class-validator';
export class CreatePostDto {
  @IsNotEmpty({ message: 'Title is required' })
  @IsString({ message: 'Title must be a string' })
  @MinLength(3, { message: 'Title must be atleast 3 characters long.' })
  @MaxLength(50, { message: 'Title can not be longer than 50 characters.' })
  title: string;

  @IsNotEmpty({ message: 'Content is required' })
  @IsString({ message: 'Content must be a string' })
  @MinLength(3, { message: 'Content must be atleast 3 characters long.' })
  content: string;

  // @IsNotEmpty({ message: 'Author email is required' })
  // @IsString({ message: 'Author name must be a string' })
  // @MinLength(5, { message: 'Author name must be atleast 5 characters long.' })
  // @MaxLength(20, {
  //   message: 'Author name can not be longer than 20 characters.',
  // })
  // authorName: string;
}
