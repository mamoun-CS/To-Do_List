'use client';
import { useEffect, useState } from 'react';
import { taskService } from '../../../services/taskService';
import { useAuthStore } from '../../../lib/store/authStore';
import { useTaskStore } from '../../../lib/store/taskStore';
import { TaskStats } from '../../../types';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import Link from 'next/link';

const STATUS_COLORS: Record<string, string> = {
  PENDING: '#f59e0b',
  IN_PROGRESS: '#60a5fa',
  COMPLETED: '#10b981',
  ARCHIVED: '#94a3b8',
};

const PRIORITY_COLORS: Record<string, string> = {
  LOW: '#34d399',
  MEDIUM: '#fbbf24',
  HIGH: '#f87171',
  URGENT: '#ff6b6b',
};

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { tasks, fetchTasks } = useTaskStore();
  const [stats, setStats] = useState<TaskStats | null>(null);
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    fetchTasks();
    taskService.getStats().then(setStats).catch(() => {}).finally(() => setLoadingStats(false));
  }, [fetchTasks]);

  const statusData = stats ? Object.entries(stats.byStatus).map(([name, value]) => ({ name, value })) : [];
  const priorityData = stats ? Object.entries(stats.byPriority).map(([name, value]) => ({ name, value })) : [];

  const statCards = [
    { label: 'Total Tasks', value: stats?.total ?? 0, icon: '📋', color: '#6c63ff' },
    { label: 'In Progress', value: stats?.byStatus.IN_PROGRESS ?? 0, icon: '⚡', color: '#60a5fa' },
    { label: 'Completed', value: stats?.byStatus.COMPLETED ?? 0, icon: '✅', color: '#10b981' },
    { label: 'Urgent', value: stats?.byPriority.URGENT ?? 0, icon: '🔥', color: '#ff6b6b' },
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">
          Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-slate-400 mt-1">Here's your productivity overview</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((card) => (
          <div key={card.label} className="glass-card p-5 transition-transform hover:-translate-y-1 duration-200">
            <div className="flex items-center justify-between mb-3">
              <span className="text-2xl">{card.icon}</span>
              <div className="w-8 h-8 rounded-full flex items-center justify-center"
                style={{ background: `${card.color}20`, border: `1px solid ${card.color}30` }}>
                <div className="w-2 h-2 rounded-full" style={{ background: card.color }} />
              </div>
            </div>
            <div className="text-3xl font-bold text-white mb-1">
              {loadingStats ? <div className="bg-white/10 rounded h-8 w-10 animate-pulse" /> : card.value}
            </div>
            <p className="text-slate-400 text-sm">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Status Pie */}
        <div className="glass-card p-6">
          <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
            <span>📊</span> Status Distribution
          </h3>
          {statusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={statusData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={3} dataKey="value">
                  {statusData.map((entry) => (
                    <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || '#6c63ff'} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: '#16213e', border: '1px solid #2d3748', borderRadius: '8px', color: '#e2e8f0' }}
                />
                <Legend formatter={(v) => <span style={{ color: '#94a3b8', fontSize: '12px' }}>{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-52 flex items-center justify-center text-slate-500">No tasks yet</div>
          )}
        </div>

        {/* Priority Bar */}
        <div className="glass-card p-6">
          <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
            <span>🎯</span> Priority Breakdown
          </h3>
          {priorityData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={priorityData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ background: '#16213e', border: '1px solid #2d3748', borderRadius: '8px', color: '#e2e8f0' }}
                />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {priorityData.map((entry) => (
                    <Cell key={entry.name} fill={PRIORITY_COLORS[entry.name] || '#6c63ff'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-52 flex items-center justify-center text-slate-500">No tasks yet</div>
          )}
        </div>
      </div>

      {/* Recent Tasks */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-white font-semibold flex items-center gap-2"><span>🕐</span> Recent Tasks</h3>
          <Link href="/tasks" className="text-violet-400 hover:text-violet-300 text-sm font-medium">View all →</Link>
        </div>
        {tasks.slice(0, 5).length === 0 ? (
          <div className="text-center py-12 text-slate-500">
            <div className="text-4xl mb-3">📝</div>
            <p>No tasks yet. <Link href="/tasks" className="text-violet-400 hover:underline">Create your first task!</Link></p>
          </div>
        ) : (
          <div className="space-y-3">
            {tasks.slice(0, 5).map((task) => (
              <div key={task.id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-white/5 transition-colors">
                <div className="w-2 h-2 rounded-full mt-0.5 flex-shrink-0"
                  style={{ background: STATUS_COLORS[task.status] }} />
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium truncate ${task.status === 'COMPLETED' ? 'line-through text-slate-500' : 'text-white'}`}>
                    {task.title}
                  </p>
                  {task.dueDate && (
                    <p className="text-xs text-slate-500 mt-0.5">
                      Due {new Date(task.dueDate).toLocaleDateString()}
                    </p>
                  )}
                </div>
                <span className={`badge badge-${task.priority.toLowerCase()}`}>{task.priority}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
