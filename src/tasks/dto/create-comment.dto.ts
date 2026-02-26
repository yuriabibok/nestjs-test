import { IsString, IsNotEmpty, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCommentDto {
  @ApiProperty({ example: 'Great progress on this task!' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  content!: string;
}
