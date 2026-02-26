/**
 * CONCEPT: Unit Testing with Jest + @nestjs/testing
 *
 * Unit tests isolate the class under test by mocking all dependencies.
 *
 * Key concepts:
 * - Test.createTestingModule(): creates an isolated NestJS module for testing
 * - Mock providers: { provide: Service, useValue: mockObject }
 * - jest.fn(): creates a mock function
 * - jest.spyOn(): spy on existing methods
 * - Each test should test ONE behavior
 * - Arrange → Act → Assert pattern
 */
import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { UsersService } from '@app/users/users.service';
import { UserRole } from '@common/types/discriminated-unions';

describe('AuthService', () => {
  let authService: AuthService;
  let usersService: Record<string, jest.Mock>;
  let jwtService: Record<string, jest.Mock>;

  // Mock user for testing
  const mockUser = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    email: 'test@example.com',
    password: '$2b$10$hashedpassword',
    firstName: 'John',
    lastName: 'Doe',
    role: UserRole.MEMBER,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  /**
   * beforeEach: runs before EACH test.
   * Creates a fresh testing module with mocked dependencies.
   * This ensures tests are isolated and don't affect each other.
   */
  beforeEach(async () => {
    // Create mock implementations
    usersService = {
      findByEmail: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn(),
      validatePassword: jest.fn(),
    } as Record<string, jest.Mock>;

    jwtService = {
      signAsync: jest.fn().mockResolvedValue('mock-token'),
      verifyAsync: jest.fn(),
    } as Record<string, jest.Mock>;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        // Replace real services with mocks
        { provide: UsersService, useValue: usersService },
        { provide: JwtService, useValue: jwtService },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              const config: Record<string, string> = {
                'jwt.secret': 'test-secret',
                'jwt.expiresIn': '15m',
                'jwt.refreshSecret': 'test-refresh-secret',
                'jwt.refreshExpiresIn': '7d',
              };
              return config[key];
            }),
          },
        },
      ],
    }).compile();

    authService = module.get<AuthService>(AuthService);
  });

  // ─── Test: Service should be defined ───────────────────────────

  it('should be defined', () => {
    expect(authService).toBeDefined();
  });

  // ─── Test: login ───────────────────────────────────────────────

  describe('login', () => {
    it('should return access and refresh tokens', async () => {
      jwtService['signAsync']
        .mockResolvedValueOnce('access-token')
        .mockResolvedValueOnce('refresh-token');

      const result = await authService.login(mockUser as any);

      expect(result).toEqual({
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
      });

      // Verify signAsync was called with correct payload
      expect(jwtService['signAsync']).toHaveBeenCalledTimes(2);
      expect(jwtService['signAsync']).toHaveBeenCalledWith(
        { sub: mockUser.id, email: mockUser.email, role: mockUser.role },
        expect.objectContaining({ secret: 'test-secret' }),
      );
    });
  });

  // ─── Test: register ────────────────────────────────────────────

  describe('register', () => {
    it('should create a user and return tokens', async () => {
      usersService['create'].mockResolvedValue(mockUser as any);
      jwtService['signAsync']
        .mockResolvedValueOnce('access-token')
        .mockResolvedValueOnce('refresh-token');

      const result = await authService.register({
        email: 'new@example.com',
        password: 'StrongP@ss1',
        firstName: 'Jane',
        lastName: 'Doe',
      });

      expect(usersService['create']).toHaveBeenCalledWith(
        expect.objectContaining({ email: 'new@example.com' }),
      );
      expect(result.accessToken).toBe('access-token');
      expect(result.refreshToken).toBe('refresh-token');
    });
  });

  // ─── Test: refreshTokens ──────────────────────────────────────

  describe('refreshTokens', () => {
    it('should return new tokens for a valid refresh token', async () => {
      jwtService['verifyAsync'].mockResolvedValue({
        sub: mockUser.id,
        email: mockUser.email,
        role: mockUser.role,
      });
      usersService['findOne'].mockResolvedValue(mockUser as any);
      jwtService['signAsync']
        .mockResolvedValueOnce('new-access-token')
        .mockResolvedValueOnce('new-refresh-token');

      const result = await authService.refreshTokens('valid-refresh-token');

      expect(result.accessToken).toBe('new-access-token');
      expect(result.refreshToken).toBe('new-refresh-token');
    });

    it('should throw UnauthorizedException for invalid refresh token', async () => {
      jwtService['verifyAsync'].mockRejectedValue(new Error('Invalid token'));

      await expect(
        authService.refreshTokens('invalid-token'),
      ).rejects.toThrow(UnauthorizedException);
    });
  });
});
