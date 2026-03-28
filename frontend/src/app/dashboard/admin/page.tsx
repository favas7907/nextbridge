'use client';
import { useEffect, useState } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import api from '@/lib/api';

interface User {
  id: number;
  email: string;
  full_name: string;
  username: string;
  role: string;
  date_joined: string;
}

interface StudentProfile {
  id: number;
  user: User;
  current_level: number;
  total_points: number;
  is_mentor_eligible: boolean;
}

export default function AdminDashboard() {
  const [users, setUsers] = useState<User[]>([]);
  const [studentProfiles, setStudentProfiles] = useState<StudentProfile[]>([]);
  const [activeTab, setActiveTab] = useState<'users' | 'students'>('users');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [usersRes, profilesRes] = await Promise.all([
          api.get('/auth/admin/users/'),
          api.get('/auth/admin/student-profiles/'),
        ]);
        setUsers(usersRes.data);
        setStudentProfiles(profilesRes.data);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const updateRole = async (userId: number, role: string) => {
    try {
      await api.patch(`/auth/admin/users/${userId}/role/`, { role });
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role } : u)));
      alert(`Role updated to ${role}`);
    } catch {
      alert('Error updating role.');
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-sky-50 text-sky-600 animate-pulse">
      Loading Admin Panel...
    </div>
  );

  const stats = {
    total: users.length,
    students: users.filter((u) => u.role === 'student').length,
    faculty: users.filter((u) => u.role === 'faculty').length,
    mentors: users.filter((u) => u.role === 'mentor').length,
    eligible: studentProfiles.filter((p) => p.is_mentor_eligible).length,
  };

  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <div className="min-h-screen bg-sky-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-6 py-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Panel</h1>
          <p className="text-gray-500 mb-8">Full platform control and user management</p>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
            {[
              { label: 'Total Users', value: stats.total, color: 'text-sky-600' },
              { label: 'Students', value: stats.students, color: 'text-sky-600' },
              { label: 'Faculty', value: stats.faculty, color: 'text-amber-600' },
              { label: 'Mentors', value: stats.mentors, color: 'text-purple-600' },
              { label: 'Mentor Eligible', value: stats.eligible, color: 'text-green-600' },
            ].map((s) => (
              <div key={s.label} className="card text-center">
                <div className={`text-3xl font-bold ${s.color}`}>{s.value}</div>
                <div className="text-xs text-gray-500 mt-1">{s.label}</div>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mb-6">
            {(['users', 'students'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-5 py-2 rounded-lg font-medium text-sm transition ${
                  activeTab === tab
                    ? 'bg-sky-500 text-white'
                    : 'bg-white text-gray-600 hover:bg-sky-50 border border-sky-100'
                }`}
              >
                {tab === 'users' ? 'All Users' : 'Student Levels'}
              </button>
            ))}
          </div>

          {/* Users Table */}
          {activeTab === 'users' && (
            <div className="card">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-sky-100">
                      <th className="text-left py-3 px-4 text-gray-500 font-medium">Name</th>
                      <th className="text-left py-3 px-4 text-gray-500 font-medium">Email</th>
                      <th className="text-left py-3 px-4 text-gray-500 font-medium">Username</th>
                      <th className="text-left py-3 px-4 text-gray-500 font-medium">Role</th>
                      <th className="text-left py-3 px-4 text-gray-500 font-medium">Change Role</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.id} className="border-b border-sky-50 hover:bg-sky-50/50">
                        <td className="py-3 px-4 font-medium text-gray-800">{u.full_name}</td>
                        <td className="py-3 px-4 text-gray-500">{u.email}</td>
                        <td className="py-3 px-4 text-gray-500">@{u.username}</td>
                        <td className="py-3 px-4">
                          <span className={`badge-${u.role}`}>{u.role}</span>
                        </td>
                        <td className="py-3 px-4">
                          <select
                            value={u.role}
                            onChange={(e) => updateRole(u.id, e.target.value)}
                            className="text-xs border border-gray-200 rounded-md px-2 py-1 focus:outline-none focus:ring-1 focus:ring-sky-400"
                          >
                            <option value="student">Student</option>
                            <option value="faculty">Faculty</option>
                            <option value="mentor">Mentor</option>
                            <option value="admin">Admin</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Student Profiles Table */}
          {activeTab === 'students' && (
            <div className="card">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-sky-100">
                      <th className="text-left py-3 px-4 text-gray-500 font-medium">Student</th>
                      <th className="text-left py-3 px-4 text-gray-500 font-medium">Level</th>
                      <th className="text-left py-3 px-4 text-gray-500 font-medium">Points</th>
                      <th className="text-left py-3 px-4 text-gray-500 font-medium">Progress</th>
                      <th className="text-left py-3 px-4 text-gray-500 font-medium">Mentor Eligible</th>
                    </tr>
                  </thead>
                  <tbody>
                    {studentProfiles.map((p) => (
                      <tr key={p.id} className="border-b border-sky-50 hover:bg-sky-50/50">
                        <td className="py-3 px-4 font-medium text-gray-800">{p.user.full_name}</td>
                        <td className="py-3 px-4">
                          <span className="bg-sky-100 text-sky-700 font-bold px-2.5 py-0.5 rounded-full text-xs">
                            Lv.{p.current_level}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-gray-600">{p.total_points} pts</td>
                        <td className="py-3 px-4 w-36">
                          <div className="bg-sky-100 rounded-full h-2">
                            <div
                              className="bg-sky-500 h-2 rounded-full"
                              style={{ width: `${Math.min(100, (p.current_level / 7) * 100)}%` }}
                            />
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          {p.is_mentor_eligible ? (
                            <span className="badge-mentor">⭐ Yes</span>
                          ) : (
                            <span className="text-gray-400 text-xs">Not yet</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}