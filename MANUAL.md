# NestJS & TypeScript Interview Preparation Manual

A comprehensive study guide for NestJS developer interviews. Every concept references actual code in this project.

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start PostgreSQL + Redis
docker-compose up -d

# 3. Copy env file
cp .env.example .env

# 4. Run in development mode
npm run start:dev

# 5. Open Swagger UI
open http://localhost:3000/api/docs
```

---

## Table of Contents

1. [Request Lifecycle](#1-request-lifecycle)
2. [Modules](#2-modules)
3. [Dependency Injection & Providers](#3-dependency-injection--providers)
4. [Controllers & Routing](#4-controllers--routing)
5. [Middleware](#5-middleware)
6. [Guards](#6-guards)
7. [Interceptors](#7-interceptors)
8. [Pipes](#8-pipes)
9. [Exception Filters](#9-exception-filters)
10. [Custom Decorators](#10-custom-decorators)
11. [Authentication (JWT + Passport)](#11-authentication-jwt--passport)
12. [Authorization (RBAC)](#12-authorization-rbac)
13. [Validation & DTOs](#13-validation--dtos)
14. [Serialization](#14-serialization)
15. [Configuration](#15-configuration)
16. [Database & TypeORM](#16-database--typeorm)
17. [CQRS](#17-cqrs)
18. [WebSockets](#18-websockets)
19. [Queues (Bull)](#19-queues-bull)
20. [Scheduling](#20-scheduling)
21. [Health Checks](#21-health-checks)
22. [Rate Limiting](#22-rate-limiting)
23. [File Upload](#23-file-upload)
24. [Server-Sent Events (SSE)](#24-server-sent-events-sse)
25. [Versioning](#25-versioning)
26. [Swagger / OpenAPI](#26-swagger--openapi)
27. [Testing](#27-testing)
28. [TypeScript Patterns](#28-typescript-patterns)

---

## 1. Request Lifecycle

**The exact order every request goes through (memorize this for interviews):**

```
Request → Middleware → Guards → Interceptors (pre) → Pipes → Handler → Interceptors (post) → Exception Filters (on error) → Response
```

| Step | Purpose | File |
|------|---------|------|
| Middleware | Modify req/res, logging, CORS | `src/common/middleware/logger.middleware.ts` |
| Guards | Authorization (yes/no) | `src/common/guards/roles.guard.ts` |
| Interceptors (pre) | Pre-processing, logging start | `src/common/interceptors/logging.interceptor.ts` |
| Pipes | Validation & transformation | `src/common/pipes/parse-optional-int.pipe.ts` |
| Handler | Business logic | Any controller method |
| Interceptors (post) | Response transformation | `src/common/interceptors/transform.interceptor.ts` |
| Exception Filters | Error handling | `src/common/filters/http-exception.filter.ts` |

**Key interview question:** "What's the difference between middleware, guards, and interceptors?"
- **Middleware**: Runs first, only knows HTTP, no ExecutionContext. Like Express middleware.
- **Guards**: Has ExecutionContext (knows which handler, can read metadata). Returns boolean.
- **Interceptors**: Wraps the handler with RxJS Observable. Can modify both request AND response.

---

## 2. Modules

NestJS organizes code into modules. Every app has one root module.

| Module Type | Description | File |
|-------------|-------------|------|
| Root Module | Entry point, imports all others | `src/app.module.ts` |
| Feature Module | Encapsulates a feature | `src/users/users.module.ts` |
| Global Module | `@Global()`, available everywhere | `src/common/common.module.ts` |
| Dynamic Module | Configurable with `forRoot()`/`forFeature()` | `src/config/config.module.ts` |

### Dynamic Module Pattern (forRoot / forFeature)

```
forRoot()  → singleton, app-wide config (e.g., ConfigModule.forRoot())
forFeature() → feature-specific config (e.g., TypeOrmModule.forFeature([User]))
forRootAsync() → async config (inject ConfigService)
```

**See:** `src/database/database.module.ts` — TypeOrmModule.forRootAsync with factory
**See:** `src/auth/auth.module.ts` — JwtModule.registerAsync

**Key interview question:** "What is a dynamic module?"
- A module whose `forRoot()` static method returns a `DynamicModule` object with configurable providers.

---

## 3. Dependency Injection & Providers

NestJS uses an IoC (Inversion of Control) container. You declare dependencies, NestJS instantiates them.

### Provider Types

| Type | Syntax | Use Case | File |
|------|--------|----------|------|
| Class | `useClass: MyService` | Standard services | `src/users/users.module.ts` |
| Value | `useValue: mockObj` | Constants, mocks | `src/users/users.service.spec.ts` |
| Factory | `useFactory: (dep) => ...` | Async init, complex setup | `src/database/database.module.ts` |
| Alias | `useExisting: OtherToken` | Create aliases | — |

### Provider Scopes

```typescript
@Injectable({ scope: Scope.DEFAULT })   // Singleton (default) — shared
@Injectable({ scope: Scope.REQUEST })   // New per request — propagates up
@Injectable({ scope: Scope.TRANSIENT }) // New per injection — independent
```

**Key interview question:** "What are the performance implications of REQUEST scope?"
- Every provider that depends on a REQUEST-scoped provider also becomes request-scoped. This can cascade up the dependency tree and create overhead.

### Global Registration via Tokens

```typescript
{ provide: APP_GUARD, useClass: JwtAuthGuard }       // Global guard with DI
{ provide: APP_INTERCEPTOR, useClass: TransformInterceptor } // Global interceptor
{ provide: APP_FILTER, useClass: AllExceptionsFilter }       // Global filter
{ provide: APP_PIPE, useClass: ValidationPipe }              // Global pipe
```

**See:** `src/auth/auth.module.ts` — APP_GUARD for JwtAuthGuard
**See:** `src/app.module.ts` — APP_GUARD for ThrottlerGuard

**Advantage over `app.useGlobalGuards()`:** participates in DI, can inject dependencies.

---

## 4. Controllers & Routing

**See:** `src/users/users.controller.ts`, `src/tasks/tasks.controller.ts`

Key decorators:

| Decorator | Purpose |
|-----------|---------|
| `@Controller('prefix')` | Route prefix |
| `@Get()`, `@Post()`, etc. | HTTP methods |
| `@Param('id')` | Route parameters |
| `@Query()` | Query parameters |
| `@Body()` | Request body |
| `@HttpCode(200)` | Override status code |
| `@ParseUUIDPipe` | Validate UUID format |
| `@Version('1')` | API versioning |

---

## 5. Middleware

**Class-based:** `src/common/middleware/logger.middleware.ts`
**Functional:** `src/common/middleware/correlation-id.middleware.ts`

```typescript
// Class: implement NestMiddleware, register in module's configure()
// Functional: plain function, use app.use() globally
```

**Registered in:** `src/common/common.module.ts` (MiddlewareConsumer)
**Global:** `src/main.ts` (correlationIdMiddleware via app.use())

---

## 6. Guards

**RBAC Guard:** `src/common/guards/roles.guard.ts`
**JWT Guard:** `src/auth/guards/jwt-auth.guard.ts`
**Throttler Guard:** `src/common/guards/throttler-behind-proxy.guard.ts`

Key pattern: Guard + Reflector + Custom Decorator

```typescript
// 1. Decorator sets metadata:     @Roles(UserRole.ADMIN)
// 2. Guard reads it via Reflector: reflector.getAllAndOverride('roles', [...])
// 3. Guard checks user's role:     requiredRoles.includes(user.role)
```

**Key interview question:** "How does `@Public()` work with a global JWT guard?"
- The guard reads `IS_PUBLIC_KEY` metadata. If present, it returns `true` without checking JWT.
- See `src/auth/guards/jwt-auth.guard.ts`

---

## 7. Interceptors

| Interceptor | Purpose | RxJS Operator | File |
|-------------|---------|---------------|------|
| Logging | Request timing | `tap()` | `src/common/interceptors/logging.interceptor.ts` |
| Transform | Wrap response | `map()` | `src/common/interceptors/transform.interceptor.ts` |
| Timeout | Request timeout | `timeout()`, `catchError()` | `src/common/interceptors/timeout.interceptor.ts` |

**How it works:**
```typescript
intercept(context, next: CallHandler) {
  // PRE-handler: runs before the route handler
  console.log('Before...');
  return next.handle().pipe(
    // POST-handler: runs after, can transform the response
    map(data => ({ data, wrapped: true }))
  );
}
```

---

## 8. Pipes

**Custom pipe:** `src/common/pipes/parse-optional-int.pipe.ts`
**Global ValidationPipe:** `src/main.ts`

### ValidationPipe Options (know these for interviews)

```typescript
new ValidationPipe({
  whitelist: true,              // Strip unknown properties
  forbidNonWhitelisted: true,   // Throw on unknown properties
  transform: true,              // Auto-transform to DTO instances
  transformOptions: {
    enableImplicitConversion: true  // Auto-convert types
  }
})
```

---

## 9. Exception Filters

**HTTP filter:** `src/common/filters/http-exception.filter.ts`
**Catch-all filter:** `src/common/filters/all-exceptions.filter.ts`

```typescript
@Catch(HttpException)  // Catches only HttpException
@Catch()               // Catches ALL exceptions (safety net)
```

**ArgumentsHost** methods: `switchToHttp()`, `switchToRpc()`, `switchToWs()`

---

## 10. Custom Decorators

| Decorator | Type | Pattern | File |
|-----------|------|---------|------|
| `@Roles()` | Method/Class | `SetMetadata()` | `src/common/decorators/roles.decorator.ts` |
| `@Public()` | Method/Class | `SetMetadata()` | `src/common/decorators/public.decorator.ts` |
| `@CurrentUser()` | Parameter | `createParamDecorator()` | `src/common/decorators/current-user.decorator.ts` |
| `@ApiPaginatedResponse()` | Method | `applyDecorators()` | `src/common/decorators/api-paginated.decorator.ts` |

---

## 11. Authentication (JWT + Passport)

**See:** `src/auth/` module

### Flow:

```
Login:     POST /auth/login → LocalAuthGuard → LocalStrategy.validate() → AuthService.login() → JWT tokens
Protected: GET /users → JwtAuthGuard → JwtStrategy.validate() → req.user set → handler
Refresh:   POST /auth/refresh → verify refresh token → new token pair
```

| File | Concept |
|------|---------|
| `src/auth/strategies/local.strategy.ts` | Username/password validation |
| `src/auth/strategies/jwt.strategy.ts` | JWT token validation |
| `src/auth/guards/jwt-auth.guard.ts` | Global guard with @Public() bypass |
| `src/auth/auth.service.ts` | Token generation, refresh logic |

---

## 12. Authorization (RBAC)

```typescript
@Roles(UserRole.ADMIN)     // Set required roles
@UseGuards(RolesGuard)     // Guard checks roles
```

**Flow:** `@Roles()` sets metadata → `RolesGuard` reads via Reflector → checks `user.role`

**See:** `src/common/decorators/roles.decorator.ts`, `src/common/guards/roles.guard.ts`

---

## 13. Validation & DTOs

| Pattern | File |
|---------|------|
| Basic validators | `src/users/dto/create-user.dto.ts` |
| Nested validation | `src/projects/dto/create-project.dto.ts` |
| Custom validator | `src/tasks/validators/is-valid-transition.validator.ts` |
| Filter DTO (query params) | `src/tasks/dto/task-filter.dto.ts` |

### NestJS Mapped Types (preserve validators)

```typescript
PartialType(CreateDto)                    // All optional
PickType(CreateDto, ['name', 'email'])    // Select fields
OmitType(CreateDto, ['password'])         // Remove fields
IntersectionType(DtoA, DtoB)             // Merge DTOs

// Composition:
PartialType(OmitType(CreateDto, ['projectId']))  // Remove + make optional
```

**See:** `src/users/dto/update-user.dto.ts`, `src/tasks/dto/update-task.dto.ts`

---

## 14. Serialization

**See:** `src/users/dto/user-response.dto.ts`, `src/users/entities/user.entity.ts`

```typescript
@Exclude()  // Remove from response (e.g., password)
@Expose({ groups: ['admin'] })  // Only include for specific groups
@Transform(({ value }) => value.toUpperCase())  // Custom transform

// Apply on controller:
@UseInterceptors(ClassSerializerInterceptor)
@SerializeOptions({ groups: ['admin'] })
```

---

## 15. Configuration

**See:** `src/config/` module

| Pattern | File |
|---------|------|
| Joi validation | `src/config/config.validation.ts` |
| Namespaced config (registerAs) | `src/config/database.config.ts` |
| ConfigModule.forRoot() | `src/config/config.module.ts` |

```typescript
// Access:
configService.get<string>('database.host')  // Namespaced
configService.get('PORT', 3000)             // With default
```

---

## 16. Database & TypeORM

| Concept | File |
|---------|------|
| Async module config | `src/database/database.module.ts` |
| Abstract base entity | `src/common/entities/base.entity.ts` |
| Entity with relations | `src/projects/entities/project.entity.ts` |
| ManyToOne / OneToMany | `src/tasks/entities/task.entity.ts` |
| ManyToMany + JoinTable | `src/projects/entities/project.entity.ts` |
| Entity subscriber | `src/tasks/subscribers/task.subscriber.ts` |

### Relation Types

```
@ManyToOne   → FK column is on THIS entity (many tasks → one project)
@OneToMany   → FK is on the OTHER entity (one project → many tasks)
@ManyToMany  → junction table (project ↔ members)
@JoinColumn  → specifies which side owns the FK
@JoinTable   → creates the junction table (only on one side)
```

---

## 17. CQRS

**See:** `src/analytics/` module

| Component | Purpose | File |
|-----------|---------|------|
| Query | Read request | `src/analytics/queries/get-dashboard.query.ts` |
| QueryHandler | Handles query, returns data | `src/analytics/queries/get-dashboard.handler.ts` |
| Event | Something that happened | `src/analytics/events/task-completed.event.ts` |
| EventHandler | Reacts to event (fire & forget) | `src/analytics/events/task-completed.handler.ts` |
| Saga | Long-running workflow (RxJS) | `src/analytics/sagas/analytics.saga.ts` |

```typescript
// Dispatch:
queryBus.execute(new GetDashboardQuery(userId))   // Returns result
eventBus.publish(new TaskCompletedEvent(...))       // Fire & forget
```

**Key interview question:** "When would you use CQRS?"
- When read and write models differ significantly, when you need independent scaling, when you have complex event-driven workflows. Don't use for simple CRUD.

---

## 18. WebSockets

**See:** `src/notifications/notifications.gateway.ts`

```typescript
@WebSocketGateway({ cors: { origin: '*' }, namespace: 'notifications' })
class NotificationsGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;

  @SubscribeMessage('joinProject')
  handleJoin(@MessageBody() id: string, @ConnectedSocket() client: Socket) { ... }
}
```

**Lifecycle hooks:** `afterInit`, `handleConnection`, `handleDisconnect`
**Rooms:** `client.join('room')`, `server.to('room').emit('event', data)`

---

## 19. Queues (Bull)

**See:** `src/notifications/notifications.processor.ts`, `src/notifications/notifications.service.ts`

```typescript
// Add job:
@InjectQueue('notifications') queue: Queue
await queue.add('send-email', { to, message }, { attempts: 3, backoff: 'exponential' })

// Process job:
@Processor('notifications')
class NotificationsProcessor {
  @Process('send-email')
  async handle(job: Job<EmailData>) { ... }

  @OnQueueFailed()
  onFailed(job: Job, error: Error) { ... }
}
```

---

## 20. Scheduling

**See:** `src/scheduler/scheduler.service.ts`

```typescript
@Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)  // Cron expression
@Interval('name', 30000)                      // Every 30 seconds

// Dynamic:
schedulerRegistry.addCronJob('name', new CronJob(...))
```

---

## 21. Health Checks

**See:** `src/health/health.controller.ts`

```typescript
@HealthCheck()
check() {
  return this.health.check([
    () => this.db.pingCheck('database'),
    () => this.memory.checkHeap('memory', 300 * 1024 * 1024),
    () => this.disk.checkStorage('disk', { path: '/', thresholdPercent: 0.1 }),
  ]);
}
```

---

## 22. Rate Limiting

**See:** `src/app.module.ts` (ThrottlerModule), `src/common/guards/throttler-behind-proxy.guard.ts`

```typescript
ThrottlerModule.forRoot([{ ttl: 60000, limit: 10 }])  // 10 requests per minute

@SkipThrottle()   // Exempt a route
@Throttle(5, 30)  // Custom limit per route
```

---

## 23. File Upload

**See:** `src/tasks/tasks.controller.ts` — `uploadAttachment` method

```typescript
@UseInterceptors(FileInterceptor('file', { storage: diskStorage({...}) }))
@UploadedFile(new ParseFilePipe({
  validators: [
    new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 }),
    new FileTypeValidator({ fileType: /image\/.*/ }),
  ]
}))
file: Express.Multer.File
```

---

## 24. Server-Sent Events (SSE)

**See:** `src/tasks/tasks.controller.ts` — `taskEvents` method

```typescript
@Sse('events')
taskEvents(): Observable<MessageEvent> {
  return interval(5000).pipe(
    map((count): MessageEvent => ({
      data: { type: 'heartbeat', count },
      id: String(count),
      type: 'task-event',
    }))
  );
}
```

---

## 25. Versioning

**See:** `src/projects/projects.controller.ts`, `src/main.ts`

```typescript
// main.ts:
app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });

// Controller:
@Version('1')    // /api/v1/projects
@Version(['1', '2'])  // Available on both versions
```

---

## 26. Swagger / OpenAPI

**See:** `src/main.ts` (setup), all controllers (decorators)

```typescript
const config = new DocumentBuilder()
  .setTitle('Task Management API')
  .addBearerAuth()
  .build();
const document = SwaggerModule.createDocument(app, config);
SwaggerModule.setup('api/docs', app, document);
```

Key decorators: `@ApiTags()`, `@ApiOperation()`, `@ApiProperty()`, `@ApiBearerAuth()`, `@ApiResponse()`

---

## 27. Testing

| Type | Purpose | Files |
|------|---------|-------|
| Unit | Test one class, mock deps | `src/auth/auth.service.spec.ts`, `src/users/users.service.spec.ts` |
| Controller | Test route→service mapping | `src/projects/projects.controller.spec.ts` |
| E2E | Full HTTP cycle | `test/app.e2e-spec.ts` |

### Key Patterns

```typescript
// Create test module:
const module = await Test.createTestingModule({
  providers: [
    MyService,
    { provide: Dependency, useValue: mockDep },              // Value mock
    { provide: getRepositoryToken(Entity), useValue: repo }, // Repository mock
  ],
}).compile();

// Mock functions:
jest.fn()                    // Create mock
jest.fn().mockResolvedValue  // Mock async return
jest.spyOn(obj, 'method')   // Spy on method

// E2E with supertest:
request(app.getHttpServer())
  .get('/api/users')
  .set('Authorization', 'Bearer token')
  .expect(200)
  .expect(res => expect(res.body.data).toHaveLength(1));
```

---

## 28. TypeScript Patterns

### Generics
**See:** `src/common/interfaces/pagination.interface.ts`

```typescript
interface PaginatedResult<T> {
  data: T[];
  meta: { total: number; page: number; ... };
}
```

### Utility Types
**See:** `src/common/types/utility-types.ts`

Custom: `DeepPartial<T>`, `DeepReadonly<T>`, `RequireAtLeastOne<T>`, `EntityFields<T>`

### Discriminated Unions
**See:** `src/common/types/discriminated-unions.ts`

```typescript
type NotificationEvent =
  | { type: 'TASK_ASSIGNED'; payload: { taskId: string; assigneeId: string } }
  | { type: 'TASK_COMPLETED'; payload: { taskId: string; completedAt: Date } };

// TypeScript narrows payload type based on `type` field in switch
```

### Template Literal Types
**See:** `src/common/types/template-literals.ts`

```typescript
type EventName = `${EntityName}.${Action}`;  // 'task.created' | 'task.updated' | ...
type HandlerName<E> = `on${Capitalize<DotToCamel<E>>}`;  // 'onTaskCreated'
```

### Module Augmentation
**See:** `src/types/express.d.ts`

```typescript
declare module 'express' {
  interface Request {
    user?: { id: string; email: string; role: UserRole };
  }
}
```

### Key tsconfig Options for NestJS

```json
{
  "experimentalDecorators": true,    // Required: enables decorators
  "emitDecoratorMetadata": true,     // Required: emit type info for DI
  "strict": true,                    // Recommended: catches errors at compile time
  "strictNullChecks": true           // Catches null/undefined errors
}
```

**Key interview question:** "Why does NestJS require `emitDecoratorMetadata`?"
- It tells TypeScript to emit `design:paramtypes` metadata using `reflect-metadata`. The IoC container reads this to know what to inject into constructors.

---

## Interview Quick Reference

### Top 10 Questions

1. **Request lifecycle order?** → Middleware → Guard → Interceptor(pre) → Pipe → Handler → Interceptor(post) → Filter
2. **Guard vs Middleware?** → Guards have ExecutionContext, know about decorators; middleware only knows HTTP
3. **Provider scopes?** → DEFAULT (singleton), REQUEST (per-request), TRANSIENT (per-injection)
4. **Dynamic modules?** → `forRoot()` returns DynamicModule with configurable providers
5. **How does DI work?** → `emitDecoratorMetadata` emits type info, IoC reads it, resolves constructor params
6. **ValidationPipe whitelist?** → Strips properties not defined in DTO, prevents mass assignment
7. **Mapped types vs TypeScript utility types?** → NestJS mapped types preserve class-validator decorators
8. **APP_GUARD vs app.useGlobalGuards()?** → APP_GUARD participates in DI (can inject deps)
9. **CQRS when to use?** → When reads/writes differ, need event-driven workflows. Not for simple CRUD.
10. **How to test services?** → `Test.createTestingModule()`, mock deps with `useValue`, use `getRepositoryToken()` for repos

---

## Project Structure

```
src/
├── main.ts              # Bootstrap, global setup
├── app.module.ts         # Root module
├── common/               # Shared: decorators, guards, interceptors, pipes, filters, middleware, types
├── config/               # Configuration with validation
├── database/             # TypeORM setup
├── auth/                 # Authentication (Passport + JWT)
├── users/                # User CRUD
├── projects/             # Project CRUD with versioning
├── tasks/                # Task CRUD with file upload, SSE, custom validator
├── notifications/        # WebSocket gateway + Bull queue
├── analytics/            # CQRS (queries, events, sagas)
├── health/               # Health checks (Terminus)
├── scheduler/            # Cron jobs
└── types/                # Type augmentation (Express)
```
