/**
 * CONCEPT: createParamDecorator - Custom Parameter Decorator
 *
 * createParamDecorator creates a decorator that extracts data from the request.
 * The factory function receives:
 * - data: any argument passed to the decorator (e.g., @CurrentUser('email') → data = 'email')
 * - ctx: ExecutionContext to access the request
 *
 * Usage:
 *   @CurrentUser() user: User          → returns full user object
 *   @CurrentUser('email') email: string → returns just the email
 */
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const CurrentUser = createParamDecorator(
  (data: string | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user;

    // If a specific property is requested, return just that property
    return data ? user?.[data] : user;
  },
);
