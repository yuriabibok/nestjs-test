/**
 * CONCEPT: CQRS Query Handler
 *
 * @QueryHandler(QueryClass) binds this to GetDashboardQuery.
 * QueryBus.execute(new GetDashboardQuery(userId)) invokes this handler.
 *
 * Unlike EventHandlers, QueryHandlers return values.
 * Only ONE handler per query (not fan-out like events).
 */
import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GetDashboardQuery } from './get-dashboard.query';
import { Task } from '@app/tasks/entities/task.entity';
import { TaskStatus } from '@common/types/discriminated-unions';

export interface DashboardResult {
  totalTasks: number;
  tasksByStatus: Record<string, number>;
  assignedToMe: number;
  completedThisWeek: number;
}

@QueryHandler(GetDashboardQuery)
export class GetDashboardHandler implements IQueryHandler<GetDashboardQuery> {
  constructor(
    @InjectRepository(Task)
    private readonly tasksRepository: Repository<Task>,
  ) {}

  async execute(query: GetDashboardQuery): Promise<DashboardResult> {
    const { userId } = query;

    // Count total tasks
    const totalTasks = await this.tasksRepository.count();

    // Count tasks by status
    const statusCounts = await this.tasksRepository
      .createQueryBuilder('task')
      .select('task.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('task.status')
      .getRawMany();

    const tasksByStatus: Record<string, number> = {};
    for (const row of statusCounts) {
      tasksByStatus[row['status'] as string] = parseInt(row['count'] as string, 10);
    }

    // Count tasks assigned to the user
    const assignedToMe = await this.tasksRepository.count({
      where: { assigneeId: userId },
    });

    // Count tasks completed this week
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    const completedThisWeek = await this.tasksRepository
      .createQueryBuilder('task')
      .where('task.status = :status', { status: TaskStatus.DONE })
      .andWhere('task.updated_at >= :date', { date: oneWeekAgo })
      .getCount();

    return {
      totalTasks,
      tasksByStatus,
      assignedToMe,
      completedThisWeek,
    };
  }
}
