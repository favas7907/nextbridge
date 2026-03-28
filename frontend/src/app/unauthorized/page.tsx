import Link from 'next/link';

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen bg-sky-50 flex items-center justify-center px-6">
      <div className="text-center max-w-md">
        <div className="text-8xl mb-6">🔒</div>
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Access Denied</h1>
        <p className="text-gray-500 mb-8">
          You don't have permission to view this page. Please contact your administrator.
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/" className="btn-secondary">Go Home</Link>
          <Link href="/login" className="btn-primary">Sign In</Link>
        </div>
      </div>
    </div>
  );
}