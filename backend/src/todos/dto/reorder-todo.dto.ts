import { IsInt, Min } from 'class-validator';

export class ReorderTodoDto {
  @IsInt()
  @Min(0)
  targetIndex!: number;
}
