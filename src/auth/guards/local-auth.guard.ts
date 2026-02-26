/**
 * CONCEPT: AuthGuard - Passport Guard Integration
 *
 * AuthGuard('local') triggers the LocalStrategy's validate() method.
 * The strategy name ('local') matches what was registered in PassportStrategy.
 *
 * This is a simple pass-through. For customization (e.g., adding
 * rate limiting on login), you would override canActivate() or handleRequest().
 */
import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class LocalAuthGuard extends AuthGuard('local') {}
