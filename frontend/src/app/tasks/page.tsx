'use client';
import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import ProtectedRoute from '@/components/ProtectedRoute';
import Link from 'next/link';
import api from '@/lib/api';

interface Task {
  id: number;
  title: string;
  description: string;
  points_reward: number;
  deadline: string | null;
  domain_name: string | null;
  min_level: number;
  max_level: number;
  submission_status: string | null;
}

const statusConfig: Record<string, { label: string; color: string }> = {
  submitted: { label: 'Under Review', color: 'badge-student' },
  passed: { label: 'Passed ✓', color: 'badge-mentor' },
  failed: { label: 'Failed', color: 'badge-admin' },
  reviewed: { label: 'Reviewed', color: 'badge-faculty' },
};

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'submitted' | 'passed'>('all');

  useEffect(() => {
    api.get('/tasks/')
      .then((res) => setTasks(res.data))
      .finally(() => setLoading(false));
  }, []);

  const filtered = tasks.filter((t) => {
    if (filter === 'all') return true;
    if (filter === 'pending') return !t.submission_status;
    if (filter === 'submitted') return t.submission_status === 'submitted';
    if (filter === 'passed') return t.submission_status === 'passed';
    return true;
  });

  return (
    <ProtectedRoute allowedRoles={['student', 'mentor']}>
      <div className="min-h-screen bg-sky-50">
        <Navbar />
        <div className="max-w-4xl mx-auto px-6 py-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Tasks</h1>
          <p className="text-gray-500 mb-8">Complete tasks to earn points and level up</p>

          <div className="flex gap-2 mb-6">
            {(['all', 'pending', 'submitted', 'passed'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition capitalize ${
                  filter === f
                    ? 'bg-sky-500 text-white'
                    : 'bg-white text-gray-600 border border-sky-200 hover:border-sky-400'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="text-center text-sky-600 py-20 animate-pulse">Loading tasks...</div>
          ) : filtered.length === 0 ? (
            <div className="card text-center py-16 text-gray-500">
              <div className="text-5xl mb-4">📋</div>
              <p>No tasks found for this filter.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map((t) => {
                const statusInfo = t.submission_status ? statusConfig[t.submission_status] : null;
                return (
                  <div key={t.id} className="card flex items-center justify-between gap-6 hover:shadow-md transition-shadow">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="font-bold text-gray-800 truncate">{t.title}</h3>
                        {statusInfo && (
                          <span className={`${statusInfo.color} shrink-0`}>
                            {statusInfo.label}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-500 line-clamp-2 mb-2">{t.description}</p>
                      <div className="flex gap-3 text-xs text-gray-400">
                        <span>Level {t.min_level}–{t.max_level}</span>
                        {t.domain_name && <span>· {t.domain_name}</span>}
                        {t.deadline && (
                          <span>· Due {new Date(t.deadline).toLocaleDateString()}</span>
                        )}
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-sky-600 font-bold mb-2">+{t.points_reward} pts</p>
                      {!t.submission_status ? (
                        <Link href={`/tasks/${t.id}`} className="btn-primary text-xs py-2 px-4">
                          Start Task
                        </Link>
                      ) : (
                        <Link href={`/tasks/${t.id}`} className="btn-secondary text-xs py-2 px-4">
                          View
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}