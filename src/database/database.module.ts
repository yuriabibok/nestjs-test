/**
 * CONCEPT: TypeOrmModule.forRootAsync() - Async Dynamic Module
 *
 * forRootAsync() allows async configuration loading.
 * Here we inject ConfigService to read database config from env vars.
 *
 * Key concepts:
 * - useFactory: async factory function that returns the config object
 * - inject: array of providers to inject into the factory
 * - The factory can be async (e.g., fetch config from Vault)
 */
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: (configService: ConfigService) => ({
        type: 'postgres' as const,
        host: configService.get<string>('database.host'),
        port: configService.get<number>('database.port'),
        username: configService.get<string>('database.username'),
        password: configService.get<string>('database.password'),
        database: configService.get<string>('database.database'),
        synchronize: configService.get<boolean>('database.synchronize'),
        autoLoadEntities: true, // Auto-discover entities from forFeature()
        logging: configService.get('NODE_ENV') === 'development',
      }),
      inject: [ConfigService],
    }),
  ],
})
export class DatabaseModule {}
