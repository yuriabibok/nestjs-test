/**
 * CONCEPT: Response DTO with Serialization Groups
 *
 * Serialization groups allow different views of the same entity:
 * - 'public': basic info (for listing, other users viewing)
 * - 'private': includes email, role (for the user themselves)
 * - 'admin': includes all info (for admins)
 *
 * Usage with ClassSerializerInterceptor:
 *   @SerializeOptions({ groups: ['admin'] })
 *   @Get('admin/users')
 *   findAllForAdmin() { ... }
 */
import { Expose } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '@common/types/discriminated-unions';

export class UserResponseDto {
  @ApiProperty()
  @Expose({ groups: ['public', 'private', 'admin'] })
  id!: string;

  @ApiProperty()
  @Expose({ groups: ['public', 'private', 'admin'] })
  firstName!: string;

  @ApiProperty()
  @Expose({ groups: ['public', 'private', 'admin'] })
  lastName!: string;

  @ApiProperty()
  @Expose({ groups: ['private', 'admin'] })
  email!: string;

  @ApiProperty({ enum: UserRole })
  @Expose({ groups: ['private', 'admin'] })
  role!: UserRole;

  @ApiProperty()
  @Expose({ groups: ['admin'] })
  isActive!: boolean;

  @ApiProperty()
  @Expose({ groups: ['public', 'private', 'admin'] })
  createdAt!: Date;
}
