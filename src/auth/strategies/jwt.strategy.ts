/**
 * CONCEPT: Passport JWT Strategy
 *
 * Validates JWT tokens from the Authorization header.
 * ExtractJwt.fromAuthHeaderAsBearerToken() extracts the token from "Bearer <token>".
 *
 * The validate() method receives the decoded JWT payload (already verified by Passport).
 * Its return value is attached to request.user.
 *
 * ConfigService injection demonstrates that strategies are NestJS providers
 * with full DI support.
 */
import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';

interface JwtPayload {
  sub: string;
  email: string;
  role: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('jwt.secret'),
    });
  }

  /**
   * Called after JWT signature is verified. The returned object
   * is set on request.user for downstream handlers/guards.
   */
  validate(payload: JwtPayload) {
    return {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
    };
  }
}
