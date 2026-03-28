'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getUser, isAuthenticated } from '@/lib/auth';

interface Props {
  children: React.ReactNode;
  allowedRoles?: string[];
}

export default function ProtectedRoute({ children, allowedRoles }: Props) {
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace('/login');
      return;
    }
    if (allowedRoles) {
      const user = getUser();
      if (!user || !allowedRoles.includes(user.role)) {
        router.replace('/unauthorized');
      }
    }
  }, []);

  return <>{children}</>;
}