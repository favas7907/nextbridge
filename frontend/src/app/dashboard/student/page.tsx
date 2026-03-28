'use client';
import { useEffect, useState } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import Link from 'next/link';
import api from '@/lib/api';
import { getUser } from '@/lib/auth';
import { useRouter } from 'next/navigation';

interface StudentProfile {
  current_level: number;
  total_points: number;
  is_mentor_eligible: boolean;
  level_label: string;
  domain_name: string | null;
}

interface Material {
  id: number;
  title: string;
  description: string;
  material_type: string;
  points_reward: number;
  is_completed: boolean;
  min_level: number;
}

interface Task {
  id: number;
  title: string;
  description: string;
  points_reward: number;
  submission_status: string | null;
  deadline: string | null;
}

const LEVEL_THRESHOLDS = [0, 100, 250, 450, 700, 1000, 1350];

export default function StudentDashboard() {
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState<number | null>(null);
  const [upgrading, setUpgrading] = useState(false);
  const router = useRouter();
  const user = getUser();

  useEffect(() => {
    const load = async () => {
      try {
        const [profileRes, materialsRes, tasksRes] = await Promise.all([
          api.get('/auth/student/profile/'),
          api.get('/courses/materials/'),
          api.get('/tasks/'),
        ]);
        setProfile(profileRes.data);
        setMaterials(materialsRes.data);
        setTasks(tasksRes.data);
      } catch {
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const completeMaterial = async (id: number) => {
    setCompleting(id);
    try {
      const res = await api.post(`/courses/materials/${id}/complete/`);
      const profileRes = await api.get('/auth/student/profile/');
      setProfile(profileRes.data);
      setMaterials((prev) =>
        prev.map((m) => (m.id === id ? { ...m, is_completed: true } : m))
      );
      if (res.data.is_mentor_eligible) {
        alert('🎉 Congratulations! You are now eligible to become a Mentor!');
      }
    } catch (e: any) {
      alert(e.response?.data?.error || 'Error.');
    } finally {
      setCompleting(null);
    }
  };

  const upgradeMentor = async () => {
    setUpgrading(true);
    try {
      await api.post('/auth/student/upgrade-to-mentor/', { confirm: true });
      alert('🏆 You are now a Mentor! Please log in again.');
      localStorage.clear();
      router.push('/login');
    } catch (e: any) {
      alert(e.response?.data?.error || 'Upgrade failed.');
    } finally {
      setUpgrading(false);
    }
  };

  const getLevelProgress = () => {
    if (!profile) return 0;
    const level = profile.current_level;
    const points = profile.total_points;
    const lo = LEVEL_THRESHOLDS[level - 1] || 0;
    const hi = LEVEL_THRESHOLDS[level] || lo + 350;
    return Math.min(100, Math.round(((points - lo) / (hi - lo)) * 100));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-sky-50">
        <div className="text-sky-600 text-lg animate-pulse">Loading your dashboard...</div>
      </div>
    );
  }

  return (
    <ProtectedRoute allowedRoles={['student']}>
      <div className="min-h-screen bg-sky-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">
              Welcome back, {user?.first_name}! 👋
            </h1>
            <p className="text-gray-500 mt-1">{profile?.level_label}</p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-8">
            <div className="card text-center">
              <div className="text-4xl font-bold text-sky-500">{profile?.current_level}</div>
              <div className="text-gray-500 text-sm mt-1">Current Level</div>
            </div>
            <div className="card text-center">
              <div className="text-4xl font-bold text-sky-500">{profile?.total_points}</div>
              <div className="text-gray-500 text-sm mt-1">Total Points</div>
            </div>
            <div className="card text-center">
              <div className="text-4xl font-bold text-sky-500">
                {materials.filter((m) => m.is_completed).length}
              </div>
              <div className="text-gray-500 text-sm mt-1">Materials Done</div>
            </div>
            <div className="card text-center">
              <div className="text-4xl font-bold text-sky-500">
                {tasks.filter((t) => t.submission_status === 'passed').length}
              </div>
              <div className="text-gray-500 text-sm mt-1">Tasks Passed</div>
            </div>
          </div>

          {/* Level Progress Bar */}
          <div className="card mb-8">
            <div className="flex justify-between items-center mb-3">
              <h2 className="font-semibold text-gray-800">Level Progress</h2>
              <span className="text-sm text-gray-500">
                {profile?.total_points} pts / {LEVEL_THRESHOLDS[profile?.current_level || 0] || '∞'} pts
              </span>
            </div>
            <div className="w-full bg-sky-100 rounded-full h-3">
              <div
                className="bg-sky-500 h-3 rounded-full transition-all duration-700"
                style={{ width: `${getLevelProgress()}%` }}
              />
            </div>
            <div className="flex justify-between mt-2">
              {[1, 2, 3, 4, 5, 6, 7].map((lvl) => (
                <div
                  key={lvl}
                  className={`text-xs font-semibold w-8 h-8 flex items-center justify-center rounded-full border-2 transition ${
                    (profile?.current_level || 0) >= lvl
                      ? 'bg-sky-500 text-white border-sky-500'
                      : 'bg-white text-gray-400 border-sky-200'
                  }`}
                >
                  {lvl}
                </div>
              ))}
            </div>
            {profile?.current_level === 7 && (
              <div className="mt-3 text-sm text-amber-700 font-medium text-center">
                ⭐ Maximum Level Reached!
              </div>
            )}
          </div>

          {/* Mentor Eligible Banner */}
          {profile?.is_mentor_eligible && (
            <div className="bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200 rounded-xl p-6 mb-8 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-amber-800 text-lg">🏆 You're Mentor Eligible!</h3>
                <p className="text-amber-600 text-sm mt-1">
                  You've reached Level 7. Upgrade your role to start mentoring other students.
                </p>
              </div>
              <button
                onClick={upgradeMentor}
                disabled={upgrading}
                className="bg-amber-500 hover:bg-amber-600 text-white font-semibold px-6 py-2.5 rounded-lg transition disabled:opacity-50"
              >
                {upgrading ? 'Upgrading...' : 'Become a Mentor'}
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Learning Materials */}
            <div>
              <h2 className="text-xl font-bold text-gray-800 mb-4">
                📚 Your Learning Materials
              </h2>
              <div className="space-y-3">
                {materials.length === 0 ? (
                  <div className="card text-center text-gray-500 py-8">
                    No materials available for your level yet.
                  </div>
                ) : (
                  materials.slice(0, 5).map((m) => (
                    <div key={m.id} className="card flex items-center justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-800 truncate">{m.title}</p>
                        <p className="text-xs text-gray-400 mt-0.5 capitalize">
                          {m.material_type} · +{m.points_reward} pts
                        </p>
                      </div>
                      {m.is_completed ? (
                        <span className="text-green-600 text-sm font-semibold shrink-0">✓ Done</span>
                      ) : (
                        <button
                          onClick={() => completeMaterial(m.id)}
                          disabled={completing === m.id}
                          className="btn-primary text-xs py-1.5 px-3 shrink-0"
                        >
                          {completing === m.id ? '...' : 'Complete'}
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Tasks */}
            <div>
              <h2 className="text-xl font-bold text-gray-800 mb-4">
                ✅ Your Tasks
              </h2>
              <div className="space-y-3">
                {tasks.length === 0 ? (
                  <div className="card text-center text-gray-500 py-8">
                    No tasks assigned yet.
                  </div>
                ) : (
                  tasks.slice(0, 5).map((t) => (
                    <div key={t.id} className="card flex items-center justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-800 truncate">{t.title}</p>
                        <p className="text-xs text-gray-400 mt-0.5">+{t.points_reward} pts</p>
                      </div>
                      <div className="shrink-0">
                        {t.submission_status === 'passed' ? (
                          <span className="badge-mentor">Passed</span>
                        ) : t.submission_status === 'submitted' ? (
                          <span className="badge-student">Submitted</span>
                        ) : t.submission_status === 'failed' ? (
                          <span className="badge-admin">Failed</span>
                        ) : (
                          <Link
                            href={`/tasks/${t.id}`}
                            className="btn-primary text-xs py-1.5 px-3"
                          >
                            Submit
                          </Link>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}