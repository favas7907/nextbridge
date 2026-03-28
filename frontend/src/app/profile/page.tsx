'use client';
import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import ProtectedRoute from '@/components/ProtectedRoute';
import api from '@/lib/api';
import { getUser, setUser, User } from '@/lib/auth';

export default function ProfilePage() {
  const [user, setUserState] = useState<User | null>(getUser());
  const [form, setForm] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    bio: user?.bio || '',
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      const res = await api.patch('/auth/me/', form);
      setUser(res.data);
      setUserState(res.data);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch {
      alert('Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const roleBadgeClass: Record<string, string> = {
    admin: 'badge-admin',
    student: 'badge-student',
    faculty: 'badge-faculty',
    mentor: 'badge-mentor',
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-sky-50">
        <Navbar />
        <div className="max-w-2xl mx-auto px-6 py-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">My Profile</h1>

          <div className="card mb-6">
            <div className="flex items-center gap-5 mb-6">
              <div className="w-20 h-20 bg-sky-200 rounded-full flex items-center justify-center text-sky-700 font-bold text-2xl">
                {user?.first_name?.[0]}{user?.last_name?.[0]}
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">{user?.full_name}</h2>
                <p className="text-gray-500 text-sm">@{user?.username}</p>
                <span className={`mt-1 inline-block ${roleBadgeClass[user?.role || 'student']}`}>
                  {user?.role}
                </span>
              </div>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              {saved && (
                <div className="bg-green-50 border border-green-200 text-green-700 rounded-lg p-3 text-sm">
                  ✓ Profile updated successfully!
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    First Name
                  </label>
                  <input
                    type="text"
                    value={form.first_name}
                    onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Last Name
                  </label>
                  <input
                    type="text"
                    value={form.last_name}
                    onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  value={user?.email}
                  disabled
                  className="input-field bg-gray-50 text-gray-400 cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Bio
                </label>
                <textarea
                  rows={4}
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  placeholder="Write a short bio about yourself..."
                  className="input-field resize-none"
                />
              </div>
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}