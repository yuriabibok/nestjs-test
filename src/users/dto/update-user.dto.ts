/**
 * CONCEPT: NestJS Mapped Types - PartialType & OmitType
 *
 * @nestjs/mapped-types provides utility functions that create new DTO classes
 * by transforming existing ones. Unlike TypeScript's built-in Partial<T>,
 * these PRESERVE class-validator decorators.
 *
 * Available mapped types:
 * - PartialType(BaseDto): makes all properties optional (keeps validators)
 * - PickType(BaseDto, ['field1', 'field2']): picks specific properties
 * - OmitType(BaseDto, ['field1']): removes specific properties
 * - IntersectionType(DtoA, DtoB): merges two DTOs
 *
 * These can be composed: PartialType(OmitType(Base, ['password']))
 */
import { PartialType, OmitType } from '@nestjs/swagger'; // swagger version extends mapped-types
import { CreateUserDto } from './create-user.dto';

/**
 * UpdateUserDto = all fields from CreateUserDto EXCEPT password, all optional.
 * Users update their password via a separate endpoint with current password verification.
 */
export class UpdateUserDto extends PartialType(
  OmitType(CreateUserDto, ['password'] as const),
) {}
