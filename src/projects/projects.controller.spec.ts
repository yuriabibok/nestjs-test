/**
 * CONCEPT: Controller Unit Test
 *
 * Controller tests verify that:
 * 1. Routes call the correct service methods
 * 2. Correct parameters are passed through
 * 3. Response is returned properly
 *
 * The service is mocked - we don't test business logic here.
 * Business logic is tested in service unit tests.
 */
import { Test, TestingModule } from '@nestjs/testing';
import { ProjectsController } from './projects.controller';
import { ProjectsService } from './projects.service';

describe('ProjectsController', () => {
  let controller: ProjectsController;
  let service: jest.Mocked<Partial<ProjectsService>>;

  const mockProject = {
    id: '123',
    name: 'Test Project',
    description: 'A test project',
    ownerId: 'user-123',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    service = {
      findAll: jest.fn().mockResolvedValue({
        data: [mockProject],
        meta: { total: 1, page: 1, limit: 10, totalPages: 1, hasNextPage: false, hasPreviousPage: false },
      }),
      findOne: jest.fn().mockResolvedValue(mockProject),
      create: jest.fn().mockResolvedValue(mockProject),
      update: jest.fn().mockResolvedValue(mockProject),
      remove: jest.fn().mockResolvedValue(undefined),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProjectsController],
      providers: [{ provide: ProjectsService, useValue: service }],
    }).compile();

    controller = module.get<ProjectsController>(ProjectsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should return paginated projects', async () => {
      const result = await controller.findAll({ page: 1, limit: 10 });

      expect(result.data).toHaveLength(1);
      expect(service.findAll).toHaveBeenCalledWith(1, 10);
    });
  });

  describe('findOne', () => {
    it('should return a single project', async () => {
      const result = await controller.findOne('123');

      expect(result).toEqual(mockProject);
      expect(service.findOne).toHaveBeenCalledWith('123');
    });
  });

  describe('create', () => {
    it('should create and return a project', async () => {
      const dto = { name: 'New Project' };
      const result = await controller.create(dto, 'user-123');

      expect(result).toEqual(mockProject);
      expect(service.create).toHaveBeenCalledWith(dto, 'user-123');
    });
  });

  describe('remove', () => {
    it('should remove a project', async () => {
      await controller.remove('123', 'user-123');

      expect(service.remove).toHaveBeenCalledWith('123', 'user-123');
    });
  });
});
