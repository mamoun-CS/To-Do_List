import api from '../lib/api';
import { Task, TaskFilters, PaginatedResponse, TaskStats, CreateTaskInput, UpdateTaskInput } from '../types';

export const taskService = {
  async getAll(filters?: TaskFilters): Promise<PaginatedResponse<Task>> {
    const res = await api.get<PaginatedResponse<Task>>('/tasks', { params: filters });
    return res.data;
  },

  async getById(id: string): Promise<Task> {
    const res = await api.get<{ data: Task }>(`/tasks/${id}`);
    return res.data.data;
  },

  async getStats(): Promise<TaskStats> {
    const res = await api.get<{ data: TaskStats }>('/tasks/stats');
    return res.data.data;
  },

  async create(data: CreateTaskInput): Promise<Task> {
    const res = await api.post<{ data: Task }>('/tasks', data);
    return res.data.data;
  },

  async update(id: string, data: UpdateTaskInput): Promise<Task> {
    const res = await api.patch<{ data: Task }>(`/tasks/${id}`, data);
    return res.data.data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/tasks/${id}`);
  },
};
