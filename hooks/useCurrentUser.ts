// hooks/useCurrentUser.ts
import { useSession } from 'next-auth/react';

/**
 * User data returned from useCurrentUser hook
 */
export interface CurrentUser {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
}

// Export type alias for convenience
export type { CurrentUser as CurrentUserType };

/**
 * Return type for useCurrentUser hook
 */
export interface UseCurrentUserReturn {
  user: CurrentUser | null;
  loading: boolean;
  isAuthenticated: boolean;
}

/**
 * Hook to access current authenticated user data
 * Simplified to use only NextAuth session without additional API calls
 * 
 * @returns {UseCurrentUserReturn} Current user data, loading state, and authentication status
 * 
 * @example
 * ```typescript
 * const { user, loading, isAuthenticated } = useCurrentUser();
 * 
 * if (loading) return <Spinner />;
 * if (!isAuthenticated) return <SignInPrompt />;
 * 
 * return <div>Welcome, {user.name}!</div>;
 * ```
 */
export const useCurrentUser = (): UseCurrentUserReturn => {
  const { data: session, status } = useSession();

  // Map session status to loading state
  const loading = status === 'loading';
  const isAuthenticated = status === 'authenticated';

  // Extract user data from session
  const user: CurrentUser | null = 
    isAuthenticated && session?.user
      ? {
          id: session.user.id,
          email: session.user.email,
          name: session.user.name || null,
          image: session.user.image || null,
        }
      : null;

  return { user, loading, isAuthenticated };
};
