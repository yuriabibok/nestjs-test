import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Project } from './entities/project.entity';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { User } from '@app/users/entities/user.entity';
import { PaginatedResult } from '@common/interfaces/pagination.interface';

@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(Project)
    private readonly projectsRepository: Repository<Project>,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async findAll(page = 1, limit = 10): Promise<PaginatedResult<Project>> {
    const [data, total] = await this.projectsRepository.findAndCount({
      skip: (page - 1) * limit,
      take: limit,
      relations: ['owner', 'members'],
      order: { createdAt: 'DESC' },
    });

    const totalPages = Math.ceil(total / limit);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    };
  }

  async findOne(id: string): Promise<Project> {
    const project = await this.projectsRepository.findOne({
      where: { id },
      relations: ['owner', 'members'],
    });
    if (!project) {
      throw new NotFoundException(`Project with ID "${id}" not found`);
    }
    return project;
  }

  async create(
    createProjectDto: CreateProjectDto,
    ownerId: string,
  ): Promise<Project> {
    const project = this.projectsRepository.create({
      ...createProjectDto,
      ownerId,
    });

    // Add members if provided
    if (createProjectDto.memberIds?.length) {
      project.members = await this.usersRepository.findBy({
        id: In(createProjectDto.memberIds),
      });
    }

    return this.projectsRepository.save(project);
  }

  async update(
    id: string,
    updateProjectDto: UpdateProjectDto,
    userId: string,
  ): Promise<Project> {
    const project = await this.findOne(id);

    if (project.ownerId !== userId) {
      throw new ForbiddenException('Only the project owner can update it');
    }

    if (updateProjectDto.memberIds) {
      project.members = await this.usersRepository.findBy({
        id: In(updateProjectDto.memberIds),
      });
    }

    Object.assign(project, {
      ...(updateProjectDto.name && { name: updateProjectDto.name }),
      ...(updateProjectDto.description !== undefined && {
        description: updateProjectDto.description,
      }),
    });

    return this.projectsRepository.save(project);
  }

  async remove(id: string, userId: string): Promise<void> {
    const project = await this.findOne(id);

    if (project.ownerId !== userId) {
      throw new ForbiddenException('Only the project owner can delete it');
    }

    await this.projectsRepository.remove(project);
  }
}
