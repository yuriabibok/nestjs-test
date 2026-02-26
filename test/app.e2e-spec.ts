/**
 * CONCEPT: End-to-End (E2E) Testing
 *
 * E2E tests verify the entire request/response cycle, including:
 * - HTTP routing
 * - Validation pipes
 * - Guards and authentication
 * - Interceptors and filters
 * - Database operations
 *
 * Key concepts:
 * - supertest: HTTP assertions library
 * - app.getHttpServer(): get the underlying HTTP server for supertest
 * - Apply same global pipes/interceptors as production
 * - Close the app in afterAll to avoid open handles
 *
 * Note: In a real project, you'd use a test database.
 * For this demo, we mock the database providers.
 */
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '@app/app.module';

describe('App (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    // Create the full application module
    // In production E2E tests, use a test database
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      // Override providers for testing
      // .overrideProvider(SomeService)
      // .useValue(mockService)
      .compile();

    app = moduleFixture.createNestApplication();

    // Apply the same global setup as main.ts
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  // ─── Health Check ──────────────────────────────────────────────

  describe('/api/health/live (GET)', () => {
    it('should return 200 OK', () => {
      return request(app.getHttpServer())
        .get('/api/health/live')
        .expect(200)
        .expect({ status: 'ok' });
    });
  });

  // ─── Auth - Register ──────────────────────────────────────────

  describe('/api/auth/register (POST)', () => {
    it('should reject invalid registration data', () => {
      return request(app.getHttpServer())
        .post('/api/auth/register')
        .send({
          email: 'not-an-email',
          password: 'weak',
        })
        .expect(400);
    });

    it('should reject empty body', () => {
      return request(app.getHttpServer())
        .post('/api/auth/register')
        .send({})
        .expect(400);
    });
  });

  // ─── Protected Routes ─────────────────────────────────────────

  describe('Protected endpoints', () => {
    it('should return 401 without JWT', () => {
      return request(app.getHttpServer())
        .get('/api/users')
        .expect(401);
    });

    it('should return 401 with invalid JWT', () => {
      return request(app.getHttpServer())
        .get('/api/users')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);
    });
  });
});
