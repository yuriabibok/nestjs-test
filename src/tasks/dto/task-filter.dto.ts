/**
 * CONCEPT: Query Parameter DTO with Transformation
 *
 * Query parameters arrive as strings. @Type(() => Number) and @Transform()
 * convert them to the correct types before validation.
 *
 * This DTO extends PaginationDto to inherit page/limit with its own filters.
 */
import { IsOptional, IsEnum, IsUUID } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { TaskStatus, TaskPriority } from '@common/types/discriminated-unions';
import { PaginationDto } from '@common/dto/pagination.dto';

export class TaskFilterDto extends PaginationDto {
  @ApiPropertyOptional({ enum: TaskStatus })
  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;

  @ApiPropertyOptional({ enum: TaskPriority })
  @IsOptional()
  @IsEnum(TaskPriority)
  priority?: TaskPriority;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  assigneeId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  projectId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  search?: string;
}
