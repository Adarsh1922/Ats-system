'use client';

import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';

export type UserRole = 'candidate' | 'recruiter';

export interface UseUserRoleReturn {
  role: UserRole | null;
  isCandidate: boolean;
  isRecruiter: boolean;
  isLoading: boolean;
  hasRole: boolean;
}

/**
 * Hook to get the current user's role
 * @returns User role information
 */
export function useUserRole(): UseUserRoleReturn {
  const { data: session, status } = useSession();
  const [role, setRole] = useState<UserRole | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (status === 'loading') {
      setIsLoading(true);
      return;
    }

    if (status === 'unauthenticated') {
      setRole(null);
      setIsLoading(false);
      return;
    }

    // Get role from session
    const sessionRole = (session?.user as any)?.role;
    
    if (sessionRole) {
      setRole(sessionRole);
      setIsLoading(false);
    } else {
      // Fetch role from API if not in session
      fetch('/api/user/role')
        .then((res) => res.json())
        .then((data) => {
          setRole(data.role || null);
          setIsLoading(false);
        })
        .catch((error) => {
          console.error('Error fetching user role:', error);
          setRole(null);
          setIsLoading(false);
        });
    }
  }, [session, status]);

  return {
    role,
    isCandidate: role === 'candidate',
    isRecruiter: role === 'recruiter',
    isLoading,
    hasRole: role !== null,
  };
}

/**
 * Check if user has a specific role
 * @param requiredRole - Role to check
 * @returns True if user has the required role
 */
export function useHasRole(requiredRole: UserRole): boolean {
  const { role } = useUserRole();
  return role === requiredRole;
}

/**
 * Check if user has any of the specified roles
 * @param allowedRoles - Array of allowed roles
 * @returns True if user has one of the allowed roles
 */
export function useHasAnyRole(allowedRoles: UserRole[]): boolean {
  const { role } = useUserRole();
  return role ? allowedRoles.includes(role) : false;
}
