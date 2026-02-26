/**
 * CONCEPT: DTO Validation with class-validator
 *
 * DTOs define the shape and validation rules for incoming request data.
 * class-validator provides decorators for declarative validation:
 *
 * - @IsString(), @IsEmail(), @IsEnum(): type validators
 * - @MinLength(), @MaxLength(), @Matches(): constraint validators
 * - @IsOptional(): allows undefined (skips validation if not provided)
 * - @IsNotEmpty(): disallows empty strings
 * - @ApiProperty(): Swagger documentation (generates OpenAPI schema)
 *
 * When used with ValidationPipe, invalid requests are automatically rejected
 * with a 400 Bad Request and descriptive error messages.
 */
import {
  IsEmail,
  IsString,
  IsNotEmpty,
  MinLength,
  MaxLength,
  Matches,
  IsOptional,
  IsEnum,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserRole } from '@common/types/discriminated-unions';

export class CreateUserDto {
  @ApiProperty({ example: 'john@example.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'StrongP@ss1', minLength: 8 })
  @IsString()
  @MinLength(8)
  @MaxLength(32)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
    message:
      'Password must contain at least one uppercase letter, one lowercase letter, and one number',
  })
  password!: string;

  @ApiProperty({ example: 'John' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  firstName!: string;

  @ApiProperty({ example: 'Doe' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  lastName!: string;

  @ApiPropertyOptional({ enum: UserRole, default: UserRole.MEMBER })
  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;
}
