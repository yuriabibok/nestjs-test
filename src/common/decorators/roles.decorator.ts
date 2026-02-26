/**
 * CONCEPT: Custom Decorator with SetMetadata
 *
 * SetMetadata attaches key-value metadata to a handler or class.
 * Guards can then read this metadata via the Reflector to make decisions.
 *
 * Usage: @Roles(UserRole.ADMIN, UserRole.MANAGER)
 */
import { SetMetadata } from '@nestjs/common';
import { UserRole } from '@common/types/discriminated-unions';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
