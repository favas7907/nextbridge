'use client';
import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import api from '@/lib/api';
import Link from 'next/link';

interface Material {
  id: number;
  title: string;
  description: string;
  material_type: string;
  points_reward: number;
  is_completed: boolean | null;
  min_level: number;
  max_level: number;
  domain_name: string | null;
  uploaded_by_name: string;
}

const typeIcons: Record<string, string> = {
  video: '🎬',
  pdf: '📄',
  article: '📰',
  presentation: '📊',
};

export default function CoursesPage() {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    api.get('/courses/materials/')
      .then((res) => setMaterials(res.data))
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'all' ? materials : materials.filter((m) => m.material_type === filter);

  return (
    <div className="min-h-screen bg-sky-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-6 py-10">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Learning Materials</h1>
        <p className="text-gray-500 mb-8">Browse all available courses and materials for your level</p>

        <div className="flex gap-2 mb-6 flex-wrap">
          {['all', 'video', 'pdf', 'article', 'presentation'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${
                filter === f
                  ? 'bg-sky-500 text-white'
                  : 'bg-white text-gray-600 border border-sky-200 hover:border-sky-400'
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center text-sky-600 py-20 animate-pulse">Loading courses...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center text-gray-500 py-20">
            No materials available. Complete tasks to unlock more!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((m) => (
              <div key={m.id} className="card hover:shadow-md transition-shadow flex flex-col">
                <div className="flex items-start justify-between mb-3">
                  <span className="text-3xl">{typeIcons[m.material_type] || '📚'}</span>
                  {m.is_completed === true && (
                    <span className="badge-mentor text-xs">✓ Completed</span>
                  )}
                </div>
                <h3 className="font-bold text-gray-800 text-lg mb-2 leading-tight">{m.title}</h3>
                <p className="text-gray-500 text-sm mb-4 flex-1 line-clamp-2">{m.description}</p>
                <div className="flex items-center justify-between pt-3 border-t border-sky-100">
                  <div className="text-xs text-gray-400">
                    <span>Level {m.min_level}–{m.max_level}</span>
                    {m.domain_name && <span className="ml-2 text-sky-500">· {m.domain_name}</span>}
                  </div>
                  <span className="text-sky-600 font-bold text-sm">+{m.points_reward} pts</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
