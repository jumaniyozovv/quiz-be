import { IsString, IsOptional, IsIn } from 'class-validator';

export class UpdateQuestionDto {
  @IsString()
  @IsOptional()
  text?: string;

  @IsString()
  @IsOptional()
  @IsIn(['A', 'B', 'C', 'D'])
  correctOption?: string;
}
