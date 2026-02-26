import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsWhere, ILike } from 'typeorm';
import { EventBus } from '@nestjs/cqrs';
import { Task } from './entities/task.entity';
import { Comment } from './entities/comment.entity';
import { Attachment } from './entities/attachment.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { CreateCommentDto } from './dto/create-comment.dto';
import { TaskFilterDto } from './dto/task-filter.dto';
import {
  TaskStatus,
  VALID_STATUS_TRANSITIONS,
} from '@common/types/discriminated-unions';
import { PaginatedResult } from '@common/interfaces/pagination.interface';
import { TaskCompletedEvent } from '@app/analytics/events/task-completed.event';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private readonly tasksRepository: Repository<Task>,
    @InjectRepository(Comment)
    private readonly commentsRepository: Repository<Comment>,
    @InjectRepository(Attachment)
    private readonly attachmentsRepository: Repository<Attachment>,
    private readonly eventBus: EventBus,
  ) {}

  async findAll(filterDto: TaskFilterDto): Promise<PaginatedResult<Task>> {
    const { page = 1, limit = 10, status, priority, assigneeId, projectId, search } = filterDto;

    // Build dynamic where clause
    const where: FindOptionsWhere<Task> = {};
    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (assigneeId) where.assigneeId = assigneeId;
    if (projectId) where.projectId = projectId;
    if (search) where.title = ILike(`%${search}%`);

    const [data, total] = await this.tasksRepository.findAndCount({
      where,
      skip: (page - 1) * limit,
      take: limit,
      relations: ['assignee', 'project', 'createdBy'],
      order: { createdAt: 'DESC' },
    });

    const totalPages = Math.ceil(total / limit);

    return {
      data,
      meta: { total, page, limit, totalPages, hasNextPage: page < totalPages, hasPreviousPage: page > 1 },
    };
  }

  async findOne(id: string): Promise<Task> {
    const task = await this.tasksRepository.findOne({
      where: { id },
      relations: ['assignee', 'project', 'createdBy', 'comments', 'attachments'],
    });
    if (!task) {
      throw new NotFoundException(`Task with ID "${id}" not found`);
    }
    return task;
  }

  async create(createTaskDto: CreateTaskDto, userId: string): Promise<Task> {
    const task = this.tasksRepository.create({
      ...createTaskDto,
      createdById: userId,
    });
    return this.tasksRepository.save(task);
  }

  async update(id: string, updateTaskDto: UpdateTaskDto): Promise<Task> {
    const task = await this.findOne(id);

    // Validate status transition if status is being changed
    if (updateTaskDto.status && updateTaskDto.status !== task.status) {
      const validTransitions = VALID_STATUS_TRANSITIONS[task.status];
      if (!validTransitions.includes(updateTaskDto.status)) {
        throw new BadRequestException(
          `Invalid status transition from "${task.status}" to "${updateTaskDto.status}". ` +
          `Valid transitions: ${validTransitions.join(', ') || 'none (terminal state)'}`,
        );
      }

      // Publish CQRS event when task is completed
      if (updateTaskDto.status === TaskStatus.DONE) {
        this.eventBus.publish(
          new TaskCompletedEvent(task.id, task.assigneeId ?? task.createdById, new Date()),
        );
      }
    }

    Object.assign(task, updateTaskDto);
    return this.tasksRepository.save(task);
  }

  async remove(id: string): Promise<void> {
    const task = await this.findOne(id);
    await this.tasksRepository.remove(task);
  }

  // ─── Comments ────────────────────────────────────────────────────

  async addComment(
    taskId: string,
    createCommentDto: CreateCommentDto,
    authorId: string,
  ): Promise<Comment> {
    await this.findOne(taskId); // Verify task exists
    const comment = this.commentsRepository.create({
      ...createCommentDto,
      taskId,
      authorId,
    });
    return this.commentsRepository.save(comment);
  }

  // ─── Attachments ─────────────────────────────────────────────────

  async addAttachment(
    taskId: string,
    file: Express.Multer.File,
    uploadedById: string,
  ): Promise<Attachment> {
    await this.findOne(taskId);
    const attachment = this.attachmentsRepository.create({
      filename: file.filename,
      originalName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      path: file.path,
      taskId,
      uploadedById,
    });
    return this.attachmentsRepository.save(attachment);
  }
}
