'use client';
import { useEffect, useState } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import api from '@/lib/api';
import { getUser } from '@/lib/auth';

interface StudentProfile {
  id: number;
  user: { full_name: string; email: string; username: string };
  current_level: number;
  total_points: number;
  is_mentor_eligible: boolean;
}

export default function MentorDashboard() {
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const user = getUser();

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/auth/admin/student-profiles/');
        setStudents(res.data);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-sky-50 text-sky-600 animate-pulse">
      Loading...
    </div>
  );

  return (
    <ProtectedRoute allowedRoles={['mentor']}>
      <div className="min-h-screen bg-sky-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="mb-8">
            <div className="inline-flex items-center gap-2 bg-purple-100 text-purple-700 px-4 py-1.5 rounded-full text-sm font-semibold mb-4">
              ⭐ Mentor
            </div>
            <h1 className="text-3xl font-bold text-gray-900">Mentor Dashboard</h1>
            <p className="text-gray-500 mt-1">
              Welcome, {user?.full_name} — Guide and inspire your students
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
            <div className="card text-center">
              <div className="text-4xl font-bold text-purple-500">{students.length}</div>
              <div className="text-gray-500 text-sm mt-1">Total Students</div>
            </div>
            <div className="card text-center">
              <div className="text-4xl font-bold text-sky-500">
                {students.filter((s) => s.current_level >= 5).length}
              </div>
              <div className="text-gray-500 text-sm mt-1">Advanced Students (Lv.5+)</div>
            </div>
            <div className="card text-center">
              <div className="text-4xl font-bold text-amber-500">
                {students.filter((s) => s.is_mentor_eligible).length}
              </div>
              <div className="text-gray-500 text-sm mt-1">Mentor Eligible</div>
            </div>
          </div>

          <div className="card">
            <h2 className="text-xl font-bold text-gray-800 mb-5">All Students Progress</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-sky-100">
                    <th className="text-left py-3 px-4 text-gray-500 font-medium">Student</th>
                    <th className="text-left py-3 px-4 text-gray-500 font-medium">Level</th>
                    <th className="text-left py-3 px-4 text-gray-500 font-medium">Points</th>
                    <th className="text-left py-3 px-4 text-gray-500 font-medium">Progress</th>
                    <th className="text-left py-3 px-4 text-gray-500 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((s) => (
                    <tr key={s.id} className="border-b border-sky-50 hover:bg-sky-50/50">
                      <td className="py-3 px-4">
                        <p className="font-medium text-gray-800">{s.user.full_name}</p>
                        <p className="text-xs text-gray-400">@{s.user.username}</p>
                      </td>
                      <td className="py-3 px-4">
                        <span className="bg-sky-100 text-sky-700 font-bold px-2.5 py-0.5 rounded-full text-xs">
                          Lv.{s.current_level}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-600">{s.total_points}</td>
                      <td className="py-3 px-4 w-40">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-sky-100 rounded-full h-2">
                            <div
                              className="bg-sky-500 h-2 rounded-full"
                              style={{ width: `${Math.min(100, (s.current_level / 7) * 100)}%` }}
                            />
                          </div>
                          <span className="text-xs text-gray-400">{s.current_level}/7</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        {s.is_mentor_eligible ? (
                          <span className="badge-mentor">⭐ Eligible</span>
                        ) : s.current_level >= 5 ? (
                          <span className="badge-student">Advanced</span>
                        ) : (
                          <span className="text-gray-400 text-xs">Learning</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}