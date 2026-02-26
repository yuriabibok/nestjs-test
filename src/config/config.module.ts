/**
 * CONCEPT: ConfigModule.forRoot() - Dynamic Module Pattern
 *
 * ConfigModule.forRoot() is a dynamic module that loads .env files
 * and makes configuration available via ConfigService.
 *
 * Dynamic module pattern:
 * - forRoot(): global, singleton configuration (app-level)
 * - forFeature(): per-feature configuration
 * - forRootAsync(): async config loading (from external source)
 *
 * Key options:
 * - isGlobal: true → makes ConfigService available everywhere without importing
 * - validationSchema → validates env vars at startup (fail-fast)
 * - load → registers namespaced config factories
 * - envFilePath → path to .env file
 */
import { Module } from '@nestjs/common';
import { ConfigModule as NestConfigModule } from '@nestjs/config';
import { configValidationSchema } from './config.validation';
import databaseConfig from './database.config';
import jwtConfig from './jwt.config';
import redisConfig from './redis.config';

@Module({
  imports: [
    NestConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '.env.example'], // Falls back to .env.example
      validationSchema: configValidationSchema,
      load: [databaseConfig, jwtConfig, redisConfig],
    }),
  ],
})
export class AppConfigModule {}
