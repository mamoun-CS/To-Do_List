import { create } from 'zustand';
import { Task, TaskFilters, PaginatedResponse } from '../../types';
import { taskService } from '../../services/taskService';

interface TaskState {
  tasks: Task[];
  meta: PaginatedResponse<Task>['meta'] | null;
  filters: TaskFilters;
  loading: boolean;
  error: string | null;
  setFilters: (filters: Partial<TaskFilters>) => void;
  fetchTasks: () => Promise<void>;
  addTask: (task: Task) => void;
  updateTask: (task: Task) => void;
  removeTask: (id: string) => void;
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  meta: null,
  filters: { page: 1, limit: 10, sortBy: 'createdAt', sortOrder: 'desc' },
  loading: false,
  error: null,

  setFilters: (newFilters) => {
    set((state) => ({ filters: { ...state.filters, ...newFilters, page: 1 } }));
    get().fetchTasks();
  },

  fetchTasks: async () => {
    set({ loading: true, error: null });
    try {
      const res = await taskService.getAll(get().filters);
      set({ tasks: res.data, meta: res.meta, loading: false });
    } catch {
      set({ error: 'Failed to fetch tasks', loading: false });
    }
  },

  addTask: (task) => set((state) => ({ tasks: [task, ...state.tasks] })),
  updateTask: (updated) => set((state) => ({ tasks: state.tasks.map((t) => (t.id === updated.id ? updated : t)) })),
  removeTask: (id) => set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) })),
}));
