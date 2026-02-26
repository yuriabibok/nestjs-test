/**
 * CONCEPT: Auth Module - Passport + JWT Integration
 *
 * Demonstrates:
 * - JwtModule.registerAsync(): async dynamic module with factory
 * - PassportModule.register(): configure default strategy
 * - APP_GUARD: global guard registration via providers array
 * - Module imports: UsersModule to access UsersService
 *
 * APP_GUARD pattern:
 *   { provide: APP_GUARD, useClass: JwtAuthGuard }
 * This registers JwtAuthGuard globally without app.useGlobalGuards().
 * The advantage: the guard participates in DI (can inject Reflector, ConfigService, etc.)
 * whereas app.useGlobalGuards() creates instances outside the DI context.
 */
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { LocalStrategy } from './strategies/local.strategy';
import { JwtStrategy } from './strategies/jwt.strategy';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { UsersModule } from '@app/users/users.module';

@Module({
  imports: [
    UsersModule, // Import to access exported UsersService
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('jwt.secret'),
        signOptions: {
          expiresIn: configService.get<string>('jwt.expiresIn'),
        },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    LocalStrategy,
    JwtStrategy,
    // Register JwtAuthGuard globally via DI (all routes require JWT by default)
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
  exports: [AuthService],
})
export class AuthModule {}
