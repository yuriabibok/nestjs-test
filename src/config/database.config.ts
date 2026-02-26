/**
 * CONCEPT: Namespaced Configuration with registerAs
 *
 * registerAs('namespace') creates a namespaced config factory.
 * Access values via: configService.get('database.host')
 * Or inject the entire namespace: @Inject(databaseConfig.KEY)
 *
 * Benefits:
 * - Type-safe configuration access
 * - Logical grouping of related config values
 * - Each config factory is independently testable
 */
import { registerAs } from '@nestjs/config';

export default registerAs('database', () => ({
  host: process.env['DB_HOST'] ?? 'localhost',
  port: parseInt(process.env['DB_PORT'] ?? '5432', 10),
  username: process.env['DB_USERNAME'] ?? 'postgres',
  password: process.env['DB_PASSWORD'] ?? 'postgres',
  database: process.env['DB_DATABASE'] ?? 'task_management',
  synchronize: process.env['NODE_ENV'] !== 'production', // Auto-sync in dev only
}));
