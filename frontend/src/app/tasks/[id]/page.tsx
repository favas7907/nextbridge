'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import ProtectedRoute from '@/components/ProtectedRoute';
import api from '@/lib/api';

interface Task {
  id: number;
  title: string;
  description: string;
  instructions: string;
  points_reward: number;
  deadline: string | null;
  domain_name: string | null;
  min_level: number;
  max_level: number;
  submission_status: string | null;
}

export default function TaskDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [task, setTask] = useState<Task | null>(null);
  const [submissionText, setSubmissionText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/tasks/${id}/`)
      .then((res) => {
        setTask(res.data);
        if (res.data.submission_status) setSubmitted(true);
      })
      .catch(() => router.push('/dashboard/student'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!submissionText.trim()) {
      setError('Please write your submission before submitting.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await api.post(`/tasks/${id}/submit/`, { submission_text: submissionText });
      setSubmitted(true);
      setTask((prev) => prev ? { ...prev, submission_status: 'submitted' } : prev);
    } catch (e: any) {
      setError(e.response?.data?.error || 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-sky-50 text-sky-600 animate-pulse">
      Loading task...
    </div>
  );

  if (!task) return null;

  const statusColors: Record<string, string> = {
    submitted: 'bg-sky-100 text-sky-700',
    passed: 'bg-green-100 text-green-700',
    failed: 'bg-red-100 text-red-700',
    reviewed: 'bg-amber-100 text-amber-700',
  };

  return (
    <ProtectedRoute allowedRoles={['student']}>
      <div className="min-h-screen bg-sky-50">
        <Navbar />
        <div className="max-w-3xl mx-auto px-6 py-10">
          <button
            onClick={() => router.back()}
            className="text-sky-600 hover:text-sky-800 text-sm font-medium mb-6 flex items-center gap-1"
          >
            ← Back
          </button>

          <div className="card mb-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{task.title}</h1>
                <div className="flex items-center gap-3 mt-2 text-sm text-gray-400">
                  <span>Level {task.min_level}–{task.max_level}</span>
                  {task.domain_name && <span>· {task.domain_name}</span>}
                  {task.deadline && (
                    <span>· Due {new Date(task.deadline).toLocaleDateString()}</span>
                  )}
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className="text-sky-600 font-bold text-lg">+{task.points_reward} pts</span>
                {task.submission_status && (
                  <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full capitalize ${statusColors[task.submission_status] || ''}`}>
                    {task.submission_status}
                  </span>
                )}
              </div>
            </div>

            <div className="mb-4">
              <h2 className="font-semibold text-gray-700 mb-2">Description</h2>
              <p className="text-gray-600 text-sm leading-relaxed">{task.description}</p>
            </div>

            <div className="bg-sky-50 rounded-lg p-4">
              <h2 className="font-semibold text-gray-700 mb-2">Instructions</h2>
              <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">
                {task.instructions}
              </p>
            </div>
          </div>

          {submitted ? (
            <div className="card text-center py-10">
              <div className="text-5xl mb-4">
                {task.submission_status === 'passed' ? '🎉' :
                 task.submission_status === 'failed' ? '❌' : '✅'}
              </div>
              <h2 className="text-xl font-bold text-gray-800 mb-2">
                {task.submission_status === 'passed' ? 'Task Passed!' :
                 task.submission_status === 'failed' ? 'Task Failed' :
                 'Submission Received!'}
              </h2>
              <p className="text-gray-500 text-sm">
                {task.submission_status === 'submitted'
                  ? 'Your submission is under review. Points will be awarded once reviewed.'
                  : task.submission_status === 'passed'
                  ? `You earned ${task.points_reward} points!`
                  : 'You can ask your faculty for feedback.'}
              </p>
            </div>
          ) : (
            <div className="card">
              <h2 className="text-xl font-bold text-gray-800 mb-5">Submit Your Work</h2>
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm mb-4">
                  {error}
                </div>
              )}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Your Submission
                  </label>
                  <textarea
                    value={submissionText}
                    onChange={(e) => setSubmissionText(e.target.value)}
                    rows={8}
                    placeholder="Write your answer, explanation, or solution here..."
                    className="input-field resize-none"
                    required
                  />
                </div>
                <button type="submit" disabled={submitting} className="btn-primary w-full">
                  {submitting ? 'Submitting...' : 'Submit Task'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}