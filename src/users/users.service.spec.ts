/**
 * CONCEPT: Testing a Service with Repository Mock
 *
 * Demonstrates mocking TypeORM Repository methods.
 * The Repository is replaced with a mock object using jest.fn().
 */
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException, ConflictException } from '@nestjs/common';
import { UsersService } from './users.service';
import { User } from './entities/user.entity';
import { UserRole } from '@common/types/discriminated-unions';

// Type helper for mocking Repository methods
type MockRepository = Record<string, jest.Mock>;

describe('UsersService', () => {
  let service: UsersService;
  let repository: MockRepository;

  const mockUser: Partial<User> = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    email: 'test@example.com',
    password: 'hashedpassword',
    firstName: 'John',
    lastName: 'Doe',
    role: UserRole.MEMBER,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    repository = {
      findOne: jest.fn(),
      findAndCount: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      remove: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          /**
           * getRepositoryToken(Entity) returns the injection token
           * that @InjectRepository(Entity) uses.
           * We provide our mock object for this token.
           */
          provide: getRepositoryToken(User),
          useValue: repository,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findOne', () => {
    it('should return a user by ID', async () => {
      repository.findOne!.mockResolvedValue(mockUser);

      const result = await service.findOne(mockUser.id!);

      expect(result).toEqual(mockUser);
      expect(repository.findOne).toHaveBeenCalledWith({
        where: { id: mockUser.id },
      });
    });

    it('should throw NotFoundException if user not found', async () => {
      repository.findOne!.mockResolvedValue(null);

      await expect(service.findOne('nonexistent-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('findAll', () => {
    it('should return paginated users', async () => {
      repository.findAndCount!.mockResolvedValue([[mockUser], 1]);

      const result = await service.findAll(1, 10);

      expect(result.data).toEqual([mockUser]);
      expect(result.meta.total).toBe(1);
      expect(result.meta.page).toBe(1);
      expect(result.meta.totalPages).toBe(1);
      expect(result.meta.hasNextPage).toBe(false);
    });
  });

  describe('create', () => {
    it('should create a new user with hashed password', async () => {
      repository.findOne!.mockResolvedValue(null); // No duplicate
      repository.create!.mockReturnValue(mockUser);
      repository.save!.mockResolvedValue(mockUser);

      const result = await service.create({
        email: 'new@example.com',
        password: 'StrongP@ss1',
        firstName: 'Jane',
        lastName: 'Doe',
      });

      expect(result).toEqual(mockUser);
      expect(repository.create).toHaveBeenCalled();
      expect(repository.save).toHaveBeenCalled();
    });

    it('should throw ConflictException for duplicate email', async () => {
      repository.findOne!.mockResolvedValue(mockUser); // Duplicate found

      await expect(
        service.create({
          email: 'test@example.com',
          password: 'StrongP@ss1',
          firstName: 'Jane',
          lastName: 'Doe',
        }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('remove', () => {
    it('should remove an existing user', async () => {
      repository.findOne!.mockResolvedValue(mockUser);
      repository.remove!.mockResolvedValue(mockUser);

      await service.remove(mockUser.id!);

      expect(repository.remove).toHaveBeenCalledWith(mockUser);
    });

    it('should throw NotFoundException if user to remove not found', async () => {
      repository.findOne!.mockResolvedValue(null);

      await expect(service.remove('nonexistent-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
