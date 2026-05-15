'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import RoleSelection from '@/components/auth/RoleSelection';
import { Loader2, AlertCircle } from 'lucide-react';

export default function RoleSelectionPage() {
  const { data: session, status, update } = useSession();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingRole, setIsCheckingRole] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showResetOption, setShowResetOption] = useState(false);

  useEffect(() => {
    // Redirect if not authenticated
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
      return;
    }

    // Check if user already has a role
    if (status === 'authenticated') {
      checkExistingRole();
    }
  }, [status, router]);

  const checkExistingRole = async () => {
    try {
      const response = await fetch('/api/user/role');
      const data = await response.json();

      if (data.role) {
        // User already has a role, redirect to appropriate page
        if (data.role === 'recruiter') {
          router.push('/dashboard/recruiter');
        } else {
          router.push('/dashboard/candidate');
        }
      } else {
        setIsCheckingRole(false);
      }
    } catch (error) {
      console.error('Error checking role:', error);
      setIsCheckingRole(false);
    }
  };

  const handleResetRole = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/user/reset-role', {
        method: 'POST',
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to reset role');
      }
      
      // Refresh the page to allow role selection again
      window.location.reload();
    } catch (error) {
      console.error('Error resetting role:', error);
      setError(error instanceof Error ? error.message : 'Failed to reset role');
      setIsLoading(false);
    }
  };

  const handleRoleSelect = async (role: 'candidate' | 'recruiter') => {
    setIsLoading(true);
    setError(null);
    setShowResetOption(false);

    try {
      const response = await fetch('/api/user/role', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ role }),
      });

      const data = await response.json();

      if (!response.ok) {
        // If role already exists (409), show reset option
        if (response.status === 409) {
          setError('You already have a role assigned. If you want to change it, please reset your role first.');
          setShowResetOption(true);
          setIsLoading(false);
          return;
        }
        throw new Error(data.error || 'Failed to set role');
      }

      // Update session to include the new role
      await update();

      // Small delay to ensure session is updated
      await new Promise(resolve => setTimeout(resolve, 500));

      // Redirect based on role
      if (role === 'recruiter') {
        router.push('/dashboard/recruiter');
      } else {
        router.push('/dashboard/candidate');
      }
    } catch (error) {
      console.error('Error setting role:', error);
      setError(error instanceof Error ? error.message : 'Failed to set role');
      setIsLoading(false);
    }
  };

  if (status === 'loading' || isCheckingRole) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto" />
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      {error && (
        <div className="mb-6 max-w-md w-full bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm text-red-800">{error}</p>
              {showResetOption && (
                <button
                  onClick={handleResetRole}
                  disabled={isLoading}
                  className="mt-3 text-sm font-medium text-red-600 hover:text-red-700 underline disabled:opacity-50"
                >
                  {isLoading ? 'Resetting...' : 'Reset Role'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
      
      <RoleSelection onRoleSelect={handleRoleSelect} isLoading={isLoading} />
    </div>
  );
}
