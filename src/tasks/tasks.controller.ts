/**
 * CONCEPT: Rich Controller - File Upload, SSE, Multiple HTTP Methods
 *
 * Demonstrates:
 * - FileInterceptor: multer integration for single file upload
 * - @UploadedFile() + ParseFilePipe: file parameter with validation
 * - @Sse(): Server-Sent Events endpoint returning Observable<MessageEvent>
 * - @Query() with custom DTO for filtering
 * - Multiple sub-resources (/:id/comments, /:id/attachments)
 */
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
  UseInterceptors,
  ClassSerializerInterceptor,
  UploadedFile,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
  Sse,
  MessageEvent,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiConsumes,
  ApiBody,
} from '@nestjs/swagger';
import { Observable, interval, map } from 'rxjs';
import { v4 as uuidv4 } from 'uuid';
import { extname } from 'path';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { CreateCommentDto } from './dto/create-comment.dto';
import { TaskFilterDto } from './dto/task-filter.dto';
import { CurrentUser } from '@common/decorators/current-user.decorator';

@ApiTags('Tasks')
@ApiBearerAuth()
@Controller('tasks')
@UseInterceptors(ClassSerializerInterceptor)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get()
  @ApiOperation({ summary: 'List tasks with filters' })
  findAll(@Query() filterDto: TaskFilterDto) {
    return this.tasksService.findAll(filterDto);
  }

  /**
   * CONCEPT: Server-Sent Events (SSE)
   *
   * @Sse() marks an endpoint as an SSE stream.
   * The handler must return Observable<MessageEvent>.
   * The connection stays open and the server pushes events to the client.
   *
   * Use cases: live dashboards, progress updates, notifications.
   * Alternative to WebSockets for one-way server→client communication.
   */
  @Sse('events')
  @ApiOperation({ summary: 'Subscribe to task events (SSE)' })
  taskEvents(): Observable<MessageEvent> {
    // Example: emit a heartbeat every 5 seconds
    // In production, this would emit real task update events
    return interval(5000).pipe(
      map(
        (count): MessageEvent => ({
          data: {
            type: 'heartbeat',
            count,
            timestamp: new Date().toISOString(),
          },
          id: String(count),
          type: 'task-event',
        }),
      ),
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get task by ID' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.tasksService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new task' })
  create(
    @Body() createTaskDto: CreateTaskDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.tasksService.create(createTaskDto, userId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a task' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateTaskDto: UpdateTaskDto,
  ) {
    return this.tasksService.update(id, updateTaskDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a task' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.tasksService.remove(id);
  }

  // ─── Comments ────────────────────────────────────────────────────

  @Post(':id/comments')
  @ApiOperation({ summary: 'Add a comment to a task' })
  addComment(
    @Param('id', ParseUUIDPipe) taskId: string,
    @Body() createCommentDto: CreateCommentDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.tasksService.addComment(taskId, createCommentDto, userId);
  }

  // ─── File Upload ─────────────────────────────────────────────────

  /**
   * CONCEPT: File Upload with Multer
   *
   * FileInterceptor('file'): handles single file upload from 'file' form field
   * diskStorage: saves to disk with unique filename
   * ParseFilePipe: validates file size and type
   *
   * Validators:
   * - MaxFileSizeValidator: rejects files larger than 5MB
   * - FileTypeValidator: only allows specific MIME types
   */
  @Post(':id/attachments')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads',
        filename: (_req, file, cb) => {
          const uniqueName = `${uuidv4()}${extname(file.originalname)}`;
          cb(null, uniqueName);
        },
      }),
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  @ApiOperation({ summary: 'Upload attachment to a task' })
  uploadAttachment(
    @Param('id', ParseUUIDPipe) taskId: string,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 }), // 5MB
          new FileTypeValidator({ fileType: /image\/(png|jpg|jpeg|gif)|application\/pdf/ }),
        ],
      }),
    )
    file: Express.Multer.File,
    @CurrentUser('id') userId: string,
  ) {
    return this.tasksService.addAttachment(taskId, file, userId);
  }
}
