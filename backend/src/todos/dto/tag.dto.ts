import { IsString, MaxLength } from 'class-validator';

export class TagDto {
  @IsString()
  @MaxLength(30)
  tag!: string;
}
