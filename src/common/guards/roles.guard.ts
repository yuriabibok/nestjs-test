/**
 * CONCEPT: Guard with Reflector
 *
 * Guards determine whether a request should be handled (authorization).
 * This guard reads @Roles() metadata set on the handler/class and checks
 * if the authenticated user has one of the required roles.
 *
 * Key concepts:
 * - CanActivate interface: returns boolean | Promise<boolean> | Observable<boolean>
 * - ExecutionContext: extends ArgumentsHost, provides getHandler() and getClass()
 * - Reflector: reads metadata attached by decorators
 * - getAllAndOverride: checks handler first, then class (handler-level overrides class-level)
 *
 * REQUEST LIFECYCLE: Guards run AFTER middleware, BEFORE interceptors and pipes.
 */
import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '@common/decorators/roles.decorator';
import { UserRole } from '@common/types/discriminated-unions';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // Read the @Roles() metadata from the handler, fall back to the class
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    // No @Roles() decorator means no restriction
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    // Extract user from request (set by JwtAuthGuard)
    const { user } = context.switchToHttp().getRequest();
    if (!user) {
      return false;
    }

    // Check if the user's role is in the required roles
    return requiredRoles.includes(user.role);
  }
}
