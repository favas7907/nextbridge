'use client';
import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import ProtectedRoute from '@/components/ProtectedRoute';
import api from '@/lib/api';

interface Submission {
  id: number;
  task_title: string;
  student_name: string;
  submission_text: string;
  status: string;
  feedback: string;
  points_awarded: number;
  submitted_at: string;
}

export default function SubmissionsPage() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviewing, setReviewing] = useState<number | null>(null);
  const [reviewForms, setReviewForms] = useState
    Record<number, { status: string; feedback: string; points_awarded: number }>
  >({});

  useEffect(() => {
    api.get('/tasks/submissions/')
      .then((res) => setSubmissions(res.data))
      .finally(() => setLoading(false));
  }, []);

  const startReview = (sub: Submission) => {
    setReviewing(sub.id);
    setReviewForms((prev) => ({
      ...prev,
      [sub.id]: {
        status: 'passed',
        feedback: '',
        points_awarded: 20,
      },
    }));
  };

  const submitReview = async (subId: number) => {
    const form = reviewForms[subId];
    if (!form.feedback.trim()) {
      alert('Please provide feedback before submitting review.');
      return;
    }
    try {
      await api.patch(`/tasks/submissions/${subId}/review/`, form);
      setSubmissions((prev) =>
        prev.map((s) =>
          s.id === subId
            ? { ...s, status: form.status, feedback: form.feedback, points_awarded: form.points_awarded }
            : s
        )
      );
      setReviewing(null);
      alert('Review submitted successfully!');
    } catch (e: any) {
      alert(e.response?.data?.error || 'Review failed.');
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-sky-50 text-sky-600 animate-pulse">
      Loading submissions...
    </div>
  );

  const pending = submissions.filter((s) => s.status === 'submitted');
  const reviewed = submissions.filter((s) => s.status !== 'submitted');

  return (
    <ProtectedRoute allowedRoles={['faculty', 'admin']}>
      <div className="min-h-screen bg-sky-50">
        <Navbar />
        <div className="max-w-5xl mx-auto px-6 py-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Task Submissions</h1>
          <p className="text-gray-500 mb-8">
            Review student submissions and award points
          </p>

          {/* Pending Reviews */}
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            Pending Review ({pending.length})
          </h2>
          {pending.length === 0 ? (
            <div className="card text-center py-8 text-gray-500 mb-8">
              No pending submissions. All caught up! ✅
            </div>
          ) : (
            <div className="space-y-4 mb-10">
              {pending.map((sub) => (
                <div key={sub.id} className="card border-l-4 border-sky-400">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-bold text-gray-800">{sub.task_title}</h3>
                      <p className="text-sm text-gray-500">
                        By {sub.student_name} ·{' '}
                        {new Date(sub.submitted_at).toLocaleDateString()}
                      </p>
                    </div>
                    <span className="badge-student">Pending</span>
                  </div>

                  <div className="bg-sky-50 rounded-lg p-4 mb-4">
                    <p className="text-sm text-gray-700 whitespace-pre-line leading-relaxed">
                      {sub.submission_text}
                    </p>
                  </div>

                  {reviewing === sub.id ? (
                    <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Decision
                          </label>
                          <select
                            value={reviewForms[sub.id]?.status}
                            onChange={(e) =>
                              setReviewForms((prev) => ({
                                ...prev,
                                [sub.id]: { ...prev[sub.id], status: e.target.value },
                              }))
                            }
                            className="input-field"
                          >
                            <option value="passed">Pass</option>
                            <option value="failed">Fail</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Points to Award
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={reviewForms[sub.id]?.points_awarded}
                            onChange={(e) =>
                              setReviewForms((prev) => ({
                                ...prev,
                                [sub.id]: { ...prev[sub.id], points_awarded: Number(e.target.value) },
                              }))
                            }
                            className="input-field"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Feedback
                        </label>
                        <textarea
                          rows={3}
                          placeholder="Provide constructive feedback to the student..."
                          value={reviewForms[sub.id]?.feedback}
                          onChange={(e) =>
                            setReviewForms((prev) => ({
                              ...prev,
                              [sub.id]: { ...prev[sub.id], feedback: e.target.value },
                            }))
                          }
                          className="input-field resize-none"
                        />
                      </div>
                      <div className="flex gap-3">
                        <button
                          onClick={() => submitReview(sub.id)}
                          className="btn-primary text-sm"
                        >
                          Submit Review
                        </button>
                        <button
                          onClick={() => setReviewing(null)}
                          className="btn-secondary text-sm"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => startReview(sub)}
                      className="btn-primary text-sm"
                    >
                      Review Submission
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Reviewed */}
          {reviewed.length > 0 && (
            <>
              <h2 className="text-xl font-bold text-gray-800 mb-4">
                Reviewed ({reviewed.length})
              </h2>
              <div className="space-y-3">
                {reviewed.map((sub) => (
                  <div
                    key={sub.id}
                    className={`card border-l-4 ${
                      sub.status === 'passed' ? 'border-green-400' : 'border-red-400'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-gray-800">{sub.task_title}</h3>
                        <p className="text-sm text-gray-500">By {sub.student_name}</p>
                        {sub.feedback && (
                          <p className="text-xs text-gray-400 mt-1 italic">"{sub.feedback}"</p>
                        )}
                      </div>
                      <div className="text-right">
                        <span
                          className={
                            sub.status === 'passed' ? 'badge-mentor' : 'badge-admin'
                          }
                        >
                          {sub.status === 'passed' ? 'Passed' : 'Failed'}
                        </span>
                        <p className="text-xs text-sky-600 font-semibold mt-1">
                          +{sub.points_awarded} pts
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}