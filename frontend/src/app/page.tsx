import Link from 'next/link';
import Navbar from '@/components/Navbar';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 to-white">
      <Navbar />

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 py-24 text-center">
        <div className="inline-block bg-sky-100 text-sky-700 text-sm font-semibold px-4 py-1.5 rounded-full mb-6">
          BTech Final Year Project
        </div>
        <h1 className="text-5xl font-bold text-gray-900 mb-6 leading-tight">
          Learn Without Limits on{' '}
          <span className="text-sky-500">NextBridge</span>
        </h1>
        <p className="text-xl text-gray-500 mb-10 max-w-2xl mx-auto">
          A tech-driven inclusive learning platform providing equitable access to engineering,
          soft skills, and management education for every student.
        </p>
        <div className="flex justify-center gap-4">
          <Link href="/register" className="btn-primary text-base px-8 py-3">
            Get Started Free
          </Link>
          <Link href="/login" className="btn-secondary text-base px-8 py-3">
            Sign In
          </Link>
        </div>
      </section>

      {/* Features Grid */}
      <section className="max-w-7xl mx-auto px-6 pb-20">
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-12">
          Everything You Need to Succeed
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: '🎓',
              title: 'Level-Based Learning',
              desc: 'Progress through 7 structured levels. General content up to Level 4, domain-specific learning beyond.',
            },
            {
              icon: '🏆',
              title: 'Become a Mentor',
              desc: 'Reach Level 7 to automatically unlock Mentor status and guide fellow students.',
            },
            {
              icon: '📚',
              title: '3 Learning Domains',
              desc: 'Choose from Engineering, Soft Skills, or Management after Level 4 based on your interests.',
            },
            {
              icon: '✅',
              title: 'Task System',
              desc: 'Complete tasks assigned by faculty, earn points, and accelerate your level progression.',
            },
            {
              icon: '👨‍🏫',
              title: 'Faculty Tools',
              desc: 'Educators can upload materials, assign tasks, and track student progress.',
            },
            {
              icon: '⚙️',
              title: 'Admin Control',
              desc: 'Full admin panel for managing users, content, domains, and platform settings.',
            },
          ].map((f) => (
            <div key={f.title} className="card hover:shadow-md transition-shadow">
              <div className="text-4xl mb-4">{f.icon}</div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">{f.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="bg-white border-t border-sky-100 py-8 text-center text-gray-400 text-sm">
        <p>NextBridge – Tech-Driven Inclusive Learning Platform</p>
        <p className="mt-1">Built with Next.js · Django · MySQL</p>
      </footer>
    </div>
  );
}