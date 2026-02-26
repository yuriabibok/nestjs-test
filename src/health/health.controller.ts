/**
 * CONCEPT: Health Checks with @nestjs/terminus
 *
 * Health checks verify that the application and its dependencies are running correctly.
 * Used by Kubernetes (liveness/readiness probes), load balancers, and monitoring.
 *
 * Key concepts:
 * - HealthCheckService: orchestrates multiple health indicators
 * - @HealthCheck(): Swagger-friendly decorator
 * - TypeOrmHealthIndicator: checks database connectivity
 * - MemoryHealthIndicator: checks memory usage
 * - DiskHealthIndicator: checks disk space
 *
 * Convention:
 * - /health/live → liveness (is the app running?)
 * - /health/ready → readiness (are dependencies ready?)
 */
import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import {
  HealthCheck,
  HealthCheckService,
  TypeOrmHealthIndicator,
  MemoryHealthIndicator,
  DiskHealthIndicator,
} from '@nestjs/terminus';
import { Public } from '@common/decorators/public.decorator';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly db: TypeOrmHealthIndicator,
    private readonly memory: MemoryHealthIndicator,
    private readonly disk: DiskHealthIndicator,
  ) {}

  @Get()
  @Public()
  @HealthCheck()
  @ApiOperation({ summary: 'Full health check' })
  check() {
    return this.health.check([
      // Database connectivity
      () => this.db.pingCheck('database'),
      // Memory: heap should not exceed 300MB
      () => this.memory.checkHeap('memory_heap', 300 * 1024 * 1024),
      // Memory: RSS should not exceed 500MB
      () => this.memory.checkRSS('memory_rss', 500 * 1024 * 1024),
      // Disk: at least 10% free on root
      () =>
        this.disk.checkStorage('disk', {
          path: '/',
          thresholdPercent: 0.1,
        }),
    ]);
  }

  @Get('live')
  @Public()
  @ApiOperation({ summary: 'Liveness probe' })
  liveness() {
    return { status: 'ok' };
  }

  @Get('ready')
  @Public()
  @HealthCheck()
  @ApiOperation({ summary: 'Readiness probe' })
  readiness() {
    return this.health.check([
      () => this.db.pingCheck('database'),
    ]);
  }
}
