import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TaskQueryDto } from './dto/task-query.dto';
export declare class TasksService {
    private prisma;
    constructor(prisma: PrismaService);
    create(userId: string, createTaskDto: CreateTaskDto): Promise<any>;
    findAll(userId: string, query: TaskQueryDto): Promise<{
        data: any;
        meta: {
            total: any;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    findOne(userId: string, id: string): Promise<any>;
    update(userId: string, id: string, updateTaskDto: UpdateTaskDto): Promise<any>;
    remove(userId: string, id: string): Promise<any>;
    getStats(userId: string): Promise<{
        total: any;
        byStatus: Record<string, number>;
        byPriority: Record<string, number>;
    }>;
}
