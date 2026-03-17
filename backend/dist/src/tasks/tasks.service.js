"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TasksService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let TasksService = class TasksService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(userId, createTaskDto) {
        return this.prisma.task.create({
            data: { ...createTaskDto, userId },
        });
    }
    async findAll(userId, query) {
        const { page = 1, limit = 10, search, status, priority, category, sortBy = 'createdAt', sortOrder = 'desc', } = query;
        const skip = (page - 1) * limit;
        const where = {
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
        const prismaAny = this.prisma;
        const [data, total] = await Promise.all([
            prismaAny.task.findMany({ where, skip, take: limit, orderBy: { [sortBy]: sortOrder } }),
            prismaAny.task.count({ where }),
        ]);
        return {
            data,
            meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
        };
    }
    async findOne(userId, id) {
        const task = await this.prisma.task.findFirst({
            where: { id, userId, deletedAt: null },
        });
        if (!task)
            throw new common_1.NotFoundException('Task not found');
        return task;
    }
    async update(userId, id, updateTaskDto) {
        await this.findOne(userId, id);
        let completedAt;
        if (updateTaskDto.status === 'COMPLETED') {
            completedAt = new Date();
        }
        return this.prisma.task.update({
            where: { id },
            data: { ...updateTaskDto, ...(completedAt && { completedAt }) },
        });
    }
    async remove(userId, id) {
        await this.findOne(userId, id);
        return this.prisma.task.update({
            where: { id },
            data: { deletedAt: new Date() },
        });
    }
    async getStats(userId) {
        const tasks = await this.prisma.task.findMany({
            where: { userId, deletedAt: null },
            select: { status: true, priority: true },
        });
        const stats = {
            total: tasks.length,
            byStatus: { PENDING: 0, IN_PROGRESS: 0, COMPLETED: 0, ARCHIVED: 0 },
            byPriority: { LOW: 0, MEDIUM: 0, HIGH: 0, URGENT: 0 },
        };
        for (const t of tasks) {
            if (t.status in stats.byStatus)
                stats.byStatus[t.status]++;
            if (t.priority in stats.byPriority)
                stats.byPriority[t.priority]++;
        }
        return stats;
    }
};
exports.TasksService = TasksService;
exports.TasksService = TasksService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], TasksService);
//# sourceMappingURL=tasks.service.js.map