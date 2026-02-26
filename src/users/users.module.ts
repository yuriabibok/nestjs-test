/**
 * CONCEPT: Feature Module
 *
 * Feature modules encapsulate related controllers, providers, and entities.
 * TypeOrmModule.forFeature() registers entity repositories for this module.
 *
 * Key concepts:
 * - imports: bring in other modules (TypeOrmModule for repository)
 * - controllers: HTTP request handlers
 * - providers: injectable services
 * - exports: make providers available to other modules that import this one
 */
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { User } from './entities/user.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([User]), // Registers User repository in this module's scope
  ],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService], // Exported so AuthModule can inject UsersService
})
export class UsersModule {}
