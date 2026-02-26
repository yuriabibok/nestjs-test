/**
 * CONCEPT: Testing with Multiple Repository Mocks + EventBus
 *
 * When a service depends on multiple repositories and the CQRS EventBus,
 * all must be mocked in the test module.
 */
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { EventBus } from '@nestjs/cqrs';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { Task } from './entities/task.entity';
import { Comment } from './entities/comment.entity';
import { Attachment } from './entities/attachment.entity';
import { TaskStatus, TaskPriority } from '@common/types/discriminated-unions';

describe('TasksService', () => {
  let service: TasksService;
  let taskRepo: Record<string, jest.Mock>;
  let eventBus: { publish: jest.Mock };

  const mockTask: Partial<Task> = {
    id: 'task-123',
    title: 'Test Task',
    status: TaskStatus.TODO,
    priority: TaskPriority.MEDIUM,
    projectId: 'project-123',
    createdById: 'user-123',
    assigneeId: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    taskRepo = {
      findOne: jest.fn(),
      findAndCount: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      remove: jest.fn(),
      count: jest.fn(),
      createQueryBuilder: jest.fn(),
    };

    eventBus = { publish: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        { provide: getRepositoryToken(Task), useValue: taskRepo },
        { provide: getRepositoryToken(Comment), useValue: { create: jest.fn(), save: jest.fn() } },
        { provide: getRepositoryToken(Attachment), useValue: { create: jest.fn(), save: jest.fn() } },
        { provide: EventBus, useValue: eventBus },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
  });

  describe('findOne', () => {
    it('should return a task', async () => {
      taskRepo.findOne.mockResolvedValue(mockTask);
      const result = await service.findOne('task-123');
      expect(result).toEqual(mockTask);
    });

    it('should throw NotFoundException', async () => {
      taskRepo.findOne.mockResolvedValue(null);
      await expect(service.findOne('nonexistent')).rejects.toThrow(NotFoundException);
    });
  });

  describe('update - status transitions', () => {
    it('should allow valid transition TODO → IN_PROGRESS', async () => {
      const task = { ...mockTask, status: TaskStatus.TODO };
      taskRepo.findOne.mockResolvedValue(task);
      taskRepo.save.mockResolvedValue({ ...task, status: TaskStatus.IN_PROGRESS });

      const result = await service.update('task-123', { status: TaskStatus.IN_PROGRESS });
      expect(result.status).toBe(TaskStatus.IN_PROGRESS);
    });

    it('should reject invalid transition TODO → DONE', async () => {
      const task = { ...mockTask, status: TaskStatus.TODO };
      taskRepo.findOne.mockResolvedValue(task);

      await expect(
        service.update('task-123', { status: TaskStatus.DONE }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should publish TaskCompletedEvent when status changes to DONE', async () => {
      const task = { ...mockTask, status: TaskStatus.IN_REVIEW };
      taskRepo.findOne.mockResolvedValue(task);
      taskRepo.save.mockResolvedValue({ ...task, status: TaskStatus.DONE });

      await service.update('task-123', { status: TaskStatus.DONE });

      expect(eventBus.publish).toHaveBeenCalledWith(
        expect.objectContaining({ taskId: 'task-123' }),
      );
    });
  });
});
