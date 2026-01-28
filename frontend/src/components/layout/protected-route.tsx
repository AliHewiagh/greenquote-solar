'use client';

import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/providers/auth-provider';
import { LoadingPage } from '@/components/ui';

interface ProtectedRouteProps {
  children: ReactNode;
  requireAdmin?: boolean;
  userOnly?: boolean; // If true, admins cannot access this route
}

export function ProtectedRoute({
  children,
  requireAdmin = false,
  userOnly = false,
}: ProtectedRouteProps) {
  const { user, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();

  const isAdmin = user?.role === 'ADMIN';

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        router.push('/login');
      } else if (requireAdmin && !isAdmin) {
        // Non-admin trying to access admin route
        router.push('/quotes');
      } else if (userOnly && isAdmin) {
        // Admin trying to access user-only route
        router.push('/admin/quotes');
      }
    }
  }, [isLoading, isAuthenticated, requireAdmin, userOnly, isAdmin, router]);

  // Show loading while checking auth
  if (isLoading) {
    return <LoadingPage message="Checking authentication..." />;
  }

  // Don't render children if not authenticated
  if (!isAuthenticated) {
    return <LoadingPage message="Redirecting to login..." />;
  }

  // Don't render children if admin required but user is not admin
  if (requireAdmin && !isAdmin) {
    return <LoadingPage message="Access denied. Redirecting..." />;
  }

  // Don't render children if user-only but user is admin
  if (userOnly && isAdmin) {
    return <LoadingPage message="Redirecting to admin dashboard..." />;
  }

  return <>{children}</>;
}
