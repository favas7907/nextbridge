'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getUser, clearAuth, User } from '@/lib/auth';
import api from '@/lib/api';

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null);
  const router = useRouter();

  useEffect(() => {
    setUser(getUser());
  }, []);

  const handleLogout = async () => {
    try {
      const refresh = localStorage.getItem('refresh_token');
      await api.post('/auth/logout/', { refresh });
    } catch {}
    clearAuth();
    router.push('/login');
  };

  const getDashboardLink = () => {
    if (!user) return '/login';
    const links: Record<string, string> = {
      admin: '/dashboard/admin',
      student: '/dashboard/student',
      faculty: '/dashboard/faculty',
      mentor: '/dashboard/mentor',
    };
    return links[user.role] || '/dashboard/student';
  };

  return (
    <nav className="bg-white border-b border-sky-100 shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-sky-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">NB</span>
            </div>
            <span className="text-sky-700 font-bold text-xl">NextBridge</span>
          </Link>

          <div className="flex items-center gap-4">
            {user ? (
              <>
                <Link
                  href={getDashboardLink()}
                  className="text-sky-600 hover:text-sky-800 font-medium text-sm transition"
                >
                  Dashboard
                </Link>
                <Link
                  href="/courses"
                  className="text-gray-600 hover:text-sky-700 text-sm transition"
                >
                  Courses
                </Link>
                <div className="flex items-center gap-3">
                  <div className="text-right hidden sm:block">
                    <p className="text-sm font-medium text-gray-800">{user.full_name}</p>
                    <span className={`badge-${user.role}`}>{user.role}</span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="btn-secondary text-sm py-2 px-4"
                  >
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <div className="flex gap-3">
                <Link href="/login" className="btn-secondary text-sm py-2 px-4">
                  Login
                </Link>
                <Link href="/register" className="btn-primary text-sm py-2 px-4">
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}