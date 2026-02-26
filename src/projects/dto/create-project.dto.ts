/**
 * CONCEPT: Nested Validation with @ValidateNested and @Type
 *
 * For nested objects in DTOs, you need both:
 * 1. @ValidateNested(): tells class-validator to validate the nested object
 * 2. @Type(() => NestedDto): tells class-transformer to instantiate the correct class
 *    (plain objects from JSON don't have class metadata)
 *
 * Without @Type(), the nested object remains a plain object and validators don't run.
 */
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsArray,
  IsUUID,
  MaxLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProjectDto {
  @ApiProperty({ example: 'My Awesome Project' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name!: string;

  @ApiPropertyOptional({ example: 'A project for doing awesome things' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @ApiPropertyOptional({
    type: [String],
    description: 'UUIDs of users to add as members',
  })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true }) // Validates each element in the array
  memberIds?: string[];
}
