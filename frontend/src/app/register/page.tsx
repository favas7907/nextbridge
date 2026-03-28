'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';
import { setUser, setTokens, User } from '@/lib/auth';

export default function RegisterPage() {
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    username: '',
    password: '',
    password2: '',
    role: 'student',
  });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    setLoading(true);
    try {
      const res = await api.post('/auth/register/', form);
      setTokens(res.data.tokens.access, res.data.tokens.refresh);
      setUser(res.data.user as User);
      const role = res.data.user.role;
      const redirectMap: Record<string, string> = {
        student: '/dashboard/student',
        faculty: '/dashboard/faculty',
      };
      router.push(redirectMap[role] || '/dashboard/student');
    } catch (err: any) {
      const data = err.response?.data;
      if (typeof data === 'object' && !data.error) {
        const errs: Record<string, string> = {};
        Object.entries(data).forEach(([k, v]) => {
          errs[k] = Array.isArray(v) ? v[0] : String(v);
        });
        setFieldErrors(errs);
      } else {
        setError(data?.error || 'Registration failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  const f = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm({ ...form, [key]: e.target.value });

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 to-blue-100 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-sky-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <span className="text-white font-bold text-2xl">NB</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Join NextBridge</h1>
          <p className="text-gray-500 mt-2">Start your learning journey today</p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">
                {error}
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">First Name</label>
                <input
                  type="text" value={form.first_name} onChange={f('first_name')}
                  placeholder="John" required className="input-field"
                />
                {fieldErrors.first_name && <p className="text-red-500 text-xs mt-1">{fieldErrors.first_name}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Last Name</label>
                <input
                  type="text" value={form.last_name} onChange={f('last_name')}
                  placeholder="Doe" required className="input-field"
                />
                {fieldErrors.last_name && <p className="text-red-500 text-xs mt-1">{fieldErrors.last_name}</p>}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
              <input
                type="email" value={form.email} onChange={f('email')}
                placeholder="you@example.com" required className="input-field"
              />
              {fieldErrors.email && <p className="text-red-500 text-xs mt-1">{fieldErrors.email}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Username</label>
              <input
                type="text" value={form.username} onChange={f('username')}
                placeholder="johndoe123" required className="input-field"
              />
              {fieldErrors.username && <p className="text-red-500 text-xs mt-1">{fieldErrors.username}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">I am a...</label>
              <select value={form.role} onChange={f('role')} className="input-field">
                <option value="student">Student</option>
                <option value="faculty">Faculty / Educator</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
              <input
                type="password" value={form.password} onChange={f('password')}
                placeholder="Min. 8 characters" required className="input-field"
              />
              {fieldErrors.password && <p className="text-red-500 text-xs mt-1">{fieldErrors.password}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Confirm Password</label>
              <input
                type="password" value={form.password2} onChange={f('password2')}
                placeholder="Repeat your password" required className="input-field"
              />
              {fieldErrors.password2 && <p className="text-red-500 text-xs mt-1">{fieldErrors.password2}</p>}
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Already have an account?{' '}
            <Link href="/login" className="text-sky-600 font-medium hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}