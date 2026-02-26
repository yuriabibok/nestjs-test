/**
 * Registration DTO extends CreateUserDto but always sets role to MEMBER.
 * Admins use the /users POST endpoint to create users with custom roles.
 */
import { OmitType } from '@nestjs/swagger';
import { CreateUserDto } from '@app/users/dto/create-user.dto';

export class RegisterDto extends OmitType(CreateUserDto, ['role'] as const) {}
