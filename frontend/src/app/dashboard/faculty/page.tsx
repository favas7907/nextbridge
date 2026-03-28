'use client';
import { useEffect, useState } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import api from '@/lib/api';
import { getUser } from '@/lib/auth';

interface Material {
  id: number;
  title: string;
  material_type: string;
  min_level: number;
  max_level: number;
  is_published: boolean;
  points_reward: number;
  created_at: string;
}

interface Domain {
  id: number;
  name: string;
  category: string;
}

export default function FacultyDashboard() {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [domains, setDomains] = useState<Domain[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const user = getUser();

  const [form, setForm] = useState({
    title: '',
    description: '',
    material_type: 'article',
    content_url: '',
    domain: '',
    min_level: 1,
    max_level: 4,
    is_domain_specific: false,
    points_reward: 10,
  });

  useEffect(() => {
    const load = async () => {
      try {
        const [mats, doms] = await Promise.all([
          api.get('/courses/faculty/my-materials/'),
          api.get('/domains/'),
        ]);
        setMaterials(mats.data);
        setDomains(doms.data);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/courses/materials/create/', {
        ...form,
        domain: form.domain || null,
      });
      const res = await api.get('/courses/faculty/my-materials/');
      setMaterials(res.data);
      setShowForm(false);
      setForm({
        title: '', description: '', material_type: 'article',
        content_url: '', domain: '', min_level: 1, max_level: 4,
        is_domain_specific: false, points_reward: 10,
      });
    } catch (e: any) {
      alert(JSON.stringify(e.response?.data) || 'Error creating material.');
    } finally {
      setSubmitting(false);
    }
  };

  const togglePublish = async (id: number) => {
    try {
      const res = await api.patch(`/courses/materials/${id}/publish/`);
      setMaterials((prev) =>
        prev.map((m) => (m.id === id ? { ...m, is_published: res.data.is_published } : m))
      );
    } catch {
      alert('Error toggling publish.');
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-sky-50 text-sky-600 animate-pulse">Loading...</div>;

  return (
    <ProtectedRoute allowedRoles={['faculty', 'admin']}>
      <div className="min-h-screen bg-sky-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Faculty Dashboard</h1>
              <p className="text-gray-500 mt-1">Welcome, {user?.full_name}</p>
            </div>
            <button onClick={() => setShowForm(!showForm)} className="btn-primary">
              {showForm ? 'Cancel' : '+ Upload Material'}
            </button>
          </div>

          {/* Upload Form */}
          {showForm && (
            <div className="card mb-8">
              <h2 className="text-xl font-bold text-gray-800 mb-5">Upload New Learning Material</h2>
              <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Title</label>
                  <input
                    type="text" value={form.title} required
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="Material title" className="input-field"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
                  <textarea
                    value={form.description} required rows={3}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Describe the material..." className="input-field resize-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Type</label>
                  <select
                    value={form.material_type}
                    onChange={(e) => setForm({ ...form, material_type: e.target.value })}
                    className="input-field"
                  >
                    <option value="article">Article</option>
                    <option value="video">Video</option>
                    <option value="pdf">PDF</option>
                    <option value="presentation">Presentation</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Content URL</label>
                  <input
                    type="url" value={form.content_url}
                    onChange={(e) => setForm({ ...form, content_url: e.target.value })}
                    placeholder="https://..." className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Min Level</label>
                  <input
                    type="number" min={1} max={7} value={form.min_level}
                    onChange={(e) => setForm({ ...form, min_level: Number(e.target.value) })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Max Level</label>
                  <input
                    type="number" min={1} max={7} value={form.max_level}
                    onChange={(e) => setForm({ ...form, max_level: Number(e.target.value) })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Domain (optional)</label>
                  <select
                    value={form.domain}
                    onChange={(e) => setForm({ ...form, domain: e.target.value })}
                    className="input-field"
                  >
                    <option value="">General (no domain)</option>
                    {domains.map((d) => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Points Reward</label>
                  <input
                    type="number" min={1} value={form.points_reward}
                    onChange={(e) => setForm({ ...form, points_reward: Number(e.target.value) })}
                    className="input-field"
                  />
                </div>
                <div className="col-span-2 flex items-center gap-2">
                  <input
                    type="checkbox" id="domain_specific"
                    checked={form.is_domain_specific}
                    onChange={(e) => setForm({ ...form, is_domain_specific: e.target.checked })}
                    className="w-4 h-4 accent-sky-500"
                  />
                  <label htmlFor="domain_specific" className="text-sm text-gray-700">
                    Domain-specific content (only visible after Level 4)
                  </label>
                </div>
                <div className="col-span-2 flex gap-3 pt-2">
                  <button type="submit" disabled={submitting} className="btn-primary">
                    {submitting ? 'Uploading...' : 'Upload Material'}
                  </button>
                  <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Materials Table */}
          <div className="card">
            <h2 className="text-xl font-bold text-gray-800 mb-5">My Materials ({materials.length})</h2>
            {materials.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No materials uploaded yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-sky-100">
                      <th className="text-left py-3 px-4 text-gray-500 font-medium">Title</th>
                      <th className="text-left py-3 px-4 text-gray-500 font-medium">Type</th>
                      <th className="text-left py-3 px-4 text-gray-500 font-medium">Level</th>
                      <th className="text-left py-3 px-4 text-gray-500 font-medium">Points</th>
                      <th className="text-left py-3 px-4 text-gray-500 font-medium">Status</th>
                      <th className="text-left py-3 px-4 text-gray-500 font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {materials.map((m) => (
                      <tr key={m.id} className="border-b border-sky-50 hover:bg-sky-50/50">
                        <td className="py-3 px-4 font-medium text-gray-800">{m.title}</td>
                        <td className="py-3 px-4 capitalize text-gray-500">{m.material_type}</td>
                        <td className="py-3 px-4 text-gray-500">{m.min_level} – {m.max_level}</td>
                        <td className="py-3 px-4 text-sky-600 font-semibold">+{m.points_reward}</td>
                        <td className="py-3 px-4">
                          <span className={m.is_published ? 'badge-mentor' : 'badge-student'}>
                            {m.is_published ? 'Published' : 'Draft'}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <button
                            onClick={() => togglePublish(m.id)}
                            className="text-xs font-medium text-sky-600 hover:text-sky-800 underline"
                          >
                            {m.is_published ? 'Unpublish' : 'Publish'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}