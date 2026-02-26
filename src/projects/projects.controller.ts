/**
 * CONCEPT: API Versioning
 *
 * NestJS supports multiple versioning strategies:
 * - URI: /v1/projects, /v2/projects (most common)
 * - Header: X-API-Version: 1
 * - Media Type: Accept: application/json;v=1
 * - Custom: any custom logic
 *
 * @Version('1') marks handlers for a specific version.
 * @Version(['1', '2']) makes a handler available in multiple versions.
 *
 * Versioning is enabled in main.ts with app.enableVersioning().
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
  Version,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
} from '@nestjs/swagger';
import { ProjectsService } from './projects.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { PaginationDto } from '@common/dto/pagination.dto';
import { CurrentUser } from '@common/decorators/current-user.decorator';

@ApiTags('Projects')
@ApiBearerAuth()
@Controller('projects')
@UseInterceptors(ClassSerializerInterceptor)
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  /**
   * GET /v1/projects - List projects (version 1)
   * GET /v2/projects - List projects (version 2 - same handler, both versions)
   */
  @Get()
  @Version(['1', '2'])
  @ApiOperation({ summary: 'List all projects' })
  findAll(@Query() paginationDto: PaginationDto) {
    return this.projectsService.findAll(paginationDto.page, paginationDto.limit);
  }

  @Get(':id')
  @Version('1')
  @ApiOperation({ summary: 'Get project by ID' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.projectsService.findOne(id);
  }

  @Post()
  @Version('1')
  @ApiOperation({ summary: 'Create a new project' })
  create(
    @Body() createProjectDto: CreateProjectDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.projectsService.create(createProjectDto, userId);
  }

  @Patch(':id')
  @Version('1')
  @ApiOperation({ summary: 'Update a project' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateProjectDto: UpdateProjectDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.projectsService.update(id, updateProjectDto, userId);
  }

  @Delete(':id')
  @Version('1')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a project' })
  remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.projectsService.remove(id, userId);
  }
}
