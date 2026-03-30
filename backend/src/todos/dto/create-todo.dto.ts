import { IsArray, IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { TodoPriority } from '../todo.types';

export class CreateTodoDto {
  @IsString()
  @MaxLength(120)
  title!: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  description?: string;

  @IsOptional()
  @IsIn(['low', 'medium', 'high'])
  priority?: TodoPriority;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];
}
