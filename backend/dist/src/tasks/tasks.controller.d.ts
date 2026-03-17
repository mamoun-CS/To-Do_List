import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TaskQueryDto } from './dto/task-query.dto';
interface AuthRequest extends Request {
    user: {
        id: string;
        email: string;
        role: string;
    };
}
export declare class TasksController {
    private readonly tasksService;
    constructor(tasksService: TasksService);
    create(req: AuthRequest, createTaskDto: CreateTaskDto): Promise<any>;
    findAll(req: AuthRequest, query: TaskQueryDto): Promise<{
        data: any;
        meta: {
            total: any;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    getStats(req: AuthRequest): Promise<{
        total: any;
        byStatus: Record<string, number>;
        byPriority: Record<string, number>;
    }>;
    findOne(req: AuthRequest, id: string): Promise<any>;
    update(req: AuthRequest, id: string, updateTaskDto: UpdateTaskDto): Promise<any>;
    remove(req: AuthRequest, id: string): Promise<any>;
}
export {};
