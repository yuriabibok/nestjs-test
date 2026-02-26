/**
 * CONCEPT: Composing Mapped Types
 *
 * OmitType + PartialType composition:
 * 1. OmitType(CreateTaskDto, ['projectId']) → removes projectId (can't change project)
 * 2. PartialType(...) → makes remaining fields optional
 *
 * Then we add the status field with its own validation.
 */
import { PartialType, OmitType } from '@nestjs/swagger';
import { IsOptional, IsEnum } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { CreateTaskDto } from './create-task.dto';
import { TaskStatus } from '@common/types/discriminated-unions';

export class UpdateTaskDto extends PartialType(
  OmitType(CreateTaskDto, ['projectId'] as const),
) {
  @ApiPropertyOptional({ enum: TaskStatus })
  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;
}
