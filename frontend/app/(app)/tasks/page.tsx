'use client';
import { useEffect, useState, useCallback } from 'react';
import { useTaskStore } from '../../../lib/store/taskStore';
import { taskService } from '../../../services/taskService';
import { Task, TaskStatus, TaskPriority, CreateTaskInput, UpdateTaskInput } from '../../../types';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';

const STATUS_LABELS: Record<TaskStatus, string> = {
  PENDING: '⏳ Pending', IN_PROGRESS: '⚡ In Progress', COMPLETED: '✅ Completed', ARCHIVED: '📦 Archived',
};
const PRIORITY_LABELS: Record<TaskPriority, string> = {
  LOW: '🟢 Low', MEDIUM: '🟡 Medium', HIGH: '🔴 High', URGENT: '🔥 Urgent',
};

type TaskFormData = CreateTaskInput;

function TaskFormModal({ onClose, existing }: { onClose: () => void; existing?: Task }) {
  const { addTask, updateTask } = useTaskStore();
  const [saving, setSaving] = useState(false);
  const { register, handleSubmit } = useForm<TaskFormData>({
    defaultValues: existing
      ? { title: existing.title, description: existing.description, status: existing.status, priority: existing.priority, category: existing.category, dueDate: existing.dueDate?.slice(0, 10), estimatedTime: existing.estimatedTime }
      : { priority: 'MEDIUM', status: 'PENDING' },
  });

  const onSubmit = async (data: TaskFormData) => {
    setSaving(true);
    try {
      if (existing) {
        const updated = await taskService.update(existing.id, data as UpdateTaskInput);
        updateTask(updated);
        toast.success('Task updated!');
      } else {
        const created = await taskService.create(data);
        addTask(created);
        toast.success('Task created!');
      }
      onClose();
    } catch {
      toast.error('Failed to save task');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="glass-card w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">{existing ? 'Edit Task' : 'New Task'}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white text-xl">✕</button>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Title *</label>
            <input {...register('title', { required: true })} className="input-field" placeholder="What needs to be done?" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Description</label>
            <textarea {...register('description')} className="input-field resize-none" rows={3} placeholder="Add details…" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Status</label>
              <select {...register('status')} className="input-field">
                {Object.keys(STATUS_LABELS).map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Priority</label>
              <select {...register('priority')} className="input-field">
                {Object.keys(PRIORITY_LABELS).map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Category</label>
              <input {...register('category')} className="input-field" placeholder="Work, Personal…" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Due Date</label>
              <input {...register('dueDate')} type="date" className="input-field" style={{ colorScheme: 'dark' }} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Estimated Time (minutes)</label>
            <input {...register('estimatedTime', { valueAsNumber: true })} type="number" className="input-field" placeholder="60" min={0} />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">
              {saving ? 'Saving…' : existing ? 'Update Task' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function TasksPage() {
  const { tasks, filters, loading, fetchTasks, removeTask, setFilters } = useTaskStore();
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState<Task | undefined>();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const handleDelete = useCallback(async (id: string) => {
    try {
      await taskService.delete(id);
      removeTask(id);
      toast.success('Task deleted');
    } catch { toast.error('Failed to delete task'); }
    setDeleteId(null);
  }, [removeTask]);

  const handleStatusChange = async (task: Task, status: TaskStatus) => {
    try {
      const updated = await taskService.update(task.id, { status });
      useTaskStore.getState().updateTask(updated);
    } catch { toast.error('Failed to update status'); }
  };

  const openEdit = (task: Task) => { setEditTask(task); setShowModal(true); };
  const openCreate = () => { setEditTask(undefined); setShowModal(true); };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">My Tasks</h1>
          <p className="text-slate-400 mt-1">{tasks.length} task{tasks.length !== 1 ? 's' : ''} showing</p>
        </div>
        <button onClick={openCreate} className="btn-primary">+ New Task</button>
      </div>

      {/* Filters */}
      <div className="glass-card p-4 mb-6">
        <div className="flex flex-wrap gap-3">
          <input
            type="text"
            className="input-field !w-52"
            placeholder="🔍 Search tasks…"
            defaultValue={filters.search}
            onChange={(e) => setFilters({ search: e.target.value })}
          />
          <select
            className="input-field !w-40"
            value={filters.status || ''}
            onChange={(e) => setFilters({ status: (e.target.value as TaskStatus) || undefined })}
          >
            <option value="">All Statuses</option>
            {(['PENDING', 'IN_PROGRESS', 'COMPLETED', 'ARCHIVED'] as TaskStatus[]).map((s) => (
              <option key={s} value={s}>{s.replace('_', ' ')}</option>
            ))}
          </select>
          <select
            className="input-field !w-36"
            value={filters.priority || ''}
            onChange={(e) => setFilters({ priority: (e.target.value as TaskPriority) || undefined })}
          >
            <option value="">All Priorities</option>
            {(['LOW', 'MEDIUM', 'HIGH', 'URGENT'] as TaskPriority[]).map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
          <select
            className="input-field !w-44"
            value={`${filters.sortBy}-${filters.sortOrder}`}
            onChange={(e) => {
              const [sortBy, sortOrder] = e.target.value.split('-') as [string, 'asc' | 'desc'];
              setFilters({ sortBy, sortOrder });
            }}
          >
            <option value="createdAt-desc">Newest First</option>
            <option value="createdAt-asc">Oldest First</option>
            <option value="dueDate-asc">Due Date ↑</option>
            <option value="dueDate-desc">Due Date ↓</option>
            <option value="priority-desc">Highest Priority</option>
          </select>
        </div>
      </div>

      {/* Task List */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="glass-card p-4 h-20 animate-pulse bg-white/5" />
          ))}
        </div>
      ) : tasks.length === 0 ? (
        <div className="glass-card p-16 text-center">
          <div className="text-5xl mb-4">📝</div>
          <h3 className="text-white font-semibold text-xl mb-2">No tasks found</h3>
          <p className="text-slate-400 mb-6">Create your first task to get started</p>
          <button onClick={openCreate} className="btn-primary mx-auto">+ Create Task</button>
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => (
            <div key={task.id} className="glass-card p-4 flex items-center gap-4 group hover:border-violet-500/30 transition-all">
              {/* Status toggle */}
              <button
                onClick={() => handleStatusChange(task, task.status === 'COMPLETED' ? 'PENDING' : 'COMPLETED')}
                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                  task.status === 'COMPLETED' ? 'bg-green-500 border-green-500' : 'border-slate-600 hover:border-green-400'
                }`}
              >
                {task.status === 'COMPLETED' && <span className="text-white text-xs">✓</span>}
              </button>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className={`font-medium truncate ${task.status === 'COMPLETED' ? 'line-through text-slate-500' : 'text-white'}`}>
                    {task.title}
                  </h3>
                  {task.category && (
                    <span className="text-xs text-slate-500 bg-white/5 px-2 py-0.5 rounded-full flex-shrink-0">
                      {task.category}
                    </span>
                  )}
                </div>
                {task.description && (
                  <p className="text-sm text-slate-500 truncate">{task.description}</p>
                )}
                <div className="flex items-center gap-2 mt-1.5">
                  <span className={`badge badge-${task.status.toLowerCase().replace('_', '_')}`}>
                    {task.status.replace('_', ' ')}
                  </span>
                  <span className={`badge badge-${task.priority.toLowerCase()}`}>{task.priority}</span>
                  {task.dueDate && (
                    <span className={`text-xs ${new Date(task.dueDate) < new Date() && task.status !== 'COMPLETED' ? 'text-red-400' : 'text-slate-500'}`}>
                      📅 {new Date(task.dueDate).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <select
                  className="text-xs bg-white/5 border border-white/10 text-slate-300 rounded-lg px-2 py-1.5 cursor-pointer hover:bg-white/10"
                  value={task.status}
                  onChange={(e) => handleStatusChange(task, e.target.value as TaskStatus)}
                >
                  {(['PENDING', 'IN_PROGRESS', 'COMPLETED', 'ARCHIVED'] as TaskStatus[]).map((s) => (
                    <option key={s} value={s}>{s.replace('_', ' ')}</option>
                  ))}
                </select>
                <button
                  onClick={() => openEdit(task)}
                  className="text-slate-400 hover:text-violet-400 p-1.5 rounded-lg hover:bg-violet-500/10 transition-colors"
                  title="Edit">✏️</button>
                {deleteId === task.id ? (
                  <div className="flex items-center gap-1">
                    <button onClick={() => handleDelete(task.id)} className="btn-danger !py-1 !px-2 text-xs">Delete</button>
                    <button onClick={() => setDeleteId(null)} className="text-slate-400 hover:text-white p-1">✕</button>
                  </div>
                ) : (
                  <button
                    onClick={() => setDeleteId(task.id)}
                    className="text-slate-400 hover:text-red-400 p-1.5 rounded-lg hover:bg-red-500/10 transition-colors"
                    title="Delete">🗑️</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && <TaskFormModal onClose={() => { setShowModal(false); setEditTask(undefined); }} existing={editTask} />}
    </div>
  );
}
