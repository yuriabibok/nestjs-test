/**
 * CONCEPT: Global JWT Guard with @Public() bypass
 *
 * When registered globally (via APP_GUARD), this guard protects ALL routes.
 * Routes decorated with @Public() are exempted using Reflector metadata.
 *
 * Key pattern:
 * 1. Check for IS_PUBLIC_KEY metadata on handler/class
 * 2. If @Public(), allow access without JWT
 * 3. Otherwise, delegate to Passport JWT validation
 *
 * This eliminates the need to add @UseGuards(JwtAuthGuard) on every controller.
 */
import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '@common/decorators/public.decorator';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) {
    super();
  }

  canActivate(context: ExecutionContext) {
    // Check if the route is marked as @Public()
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true; // Skip JWT validation
    }

    // Delegate to Passport's JWT validation
    return super.canActivate(context);
  }
}
