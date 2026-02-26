/**
 * CONCEPT: Passport Local Strategy
 *
 * Passport strategies encapsulate authentication logic.
 * PassportStrategy(Strategy) is a mixin that integrates Passport with NestJS DI.
 *
 * The validate() method:
 * - Called AFTER Passport extracts credentials from the request
 * - For local strategy: receives username (email) and password
 * - Return value is attached to request.user
 * - Throw UnauthorizedException to reject
 *
 * Triggered by LocalAuthGuard (AuthGuard('local'))
 */
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-local';
import { UsersService } from '@app/users/users.service';

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly usersService: UsersService) {
    super({
      usernameField: 'email', // Use 'email' instead of default 'username'
    });
  }

  async validate(email: string, password: string): Promise<unknown> {
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await this.usersService.validatePassword(
      password,
      user.password,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Return value becomes request.user
    return user;
  }
}
