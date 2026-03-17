import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TaskQueryDto } from './dto/task-query.dto';

type WhereInput = {
  userId: string;
  deletedAt: null;
  status?: string;
  priority?: string;
  category?: string;
  OR?: Array<{ title?: object; description?: object }>;
};

@Injectable()
export class TasksService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, createTaskDto: CreateTaskDto) {
    return (this.prisma as any).task.create({
      data: { ...createTaskDto, userId },
    });
  }

  async findAll(userId: string, query: TaskQueryDto) {
    const {
      page = 1,
      limit = 10,
      search,
      status,
      priority,
      category,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = query;
    const skip = (page - 1) * limit;

    const where: WhereInput = {
      userId,
      deletedAt: null,
      ...(status && { status }),
      ...(priority && { priority }),
      ...(category && { category }),
      ...(search && {
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const prismaAny = this.prisma as any;
    const [data, total] = await Promise.all([
      prismaAny.task.findMany({ where, skip, take: limit, orderBy: { [sortBy]: sortOrder } }),
      prismaAny.task.count({ where }),
    ]);

    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(userId: string, id: string) {
    const task = await (this.prisma as any).task.findFirst({
      where: { id, userId, deletedAt: null },
    });
    if (!task) throw new NotFoundException('Task not found');
    return task;
  }

  async update(userId: string, id: string, updateTaskDto: UpdateTaskDto) {
    await this.findOne(userId, id);
    let completedAt: Date | undefined;
    if ((updateTaskDto as any).status === 'COMPLETED') {
      completedAt = new Date();
    }
    return (this.prisma as any).task.update({
      where: { id },
      data: { ...updateTaskDto, ...(completedAt && { completedAt }) },
    });
  }

  async remove(userId: string, id: string) {
    await this.findOne(userId, id);
    return (this.prisma as any).task.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async getStats(userId: string) {
    const tasks = await (this.prisma as any).task.findMany({
      where: { userId, deletedAt: null },
      select: { status: true, priority: true },
    });

    const stats = {
      total: tasks.length,
      byStatus: { PENDING: 0, IN_PROGRESS: 0, COMPLETED: 0, ARCHIVED: 0 } as Record<string, number>,
      byPriority: { LOW: 0, MEDIUM: 0, HIGH: 0, URGENT: 0 } as Record<string, number>,
    };

    for (const t of tasks) {
      if (t.status in stats.byStatus) stats.byStatus[t.status]++;
      if (t.priority in stats.byPriority) stats.byPriority[t.priority]++;
    }

    return stats;
  }
}
