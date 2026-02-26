/**
 * CONCEPT: Custom Decorator to skip authentication
 *
 * When JwtAuthGuard is applied globally, all routes require a JWT.
 * Mark specific routes as @Public() to skip the guard.
 * The guard checks for this metadata and allows access if present.
 */
import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
