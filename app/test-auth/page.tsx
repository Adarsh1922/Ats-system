'use client';

import { useSession } from 'next-auth/react';
import { useState } from 'react';
import { Loader2, RefreshCw } from 'lucide-react';

export default function TestAuthPage() {
  const { data: session, status } = useSession();
  const [debugData, setDebugData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [resetResult, setResetResult] = useState<string | null>(null);

  const fetchDebugInfo = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/user/debug');
      const data = await response.json();
      setDebugData(data);
    } catch (error) {
      console.error('Error fetching debug info:', error);
      setDebugData({ error: error instanceof Error ? error.message : 'Unknown error' });
    } finally {
      setIsLoading(false);
    }
  };

  const resetRole = async () => {
    setIsLoading(true);
    setResetResult(null);
    try {
      const response = await fetch('/api/user/reset-role', {
        method: 'POST',
      });
      const data = await response.json();
      
      if (response.ok) {
        setResetResult('✅ Role reset successfully! You can now select a new role.');
        // Refresh debug data
        await fetchDebugInfo();
      } else {
        setResetResult(`❌ Error: ${data.error}`);
      }
    } catch (error) {
      console.error('Error resetting role:', error);
      setResetResult(`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Authentication Debug Page</h1>

        {/* Session Info */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Session Status: {status}</h2>
          {status === 'loading' && (
            <div className="flex items-center gap-2 text-gray-600">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Loading session...</span>
            </div>
          )}
          {status === 'authenticated' && session && (
            <div className="space-y-2">
              <p><strong>User ID:</strong> {session.user.id}</p>
              <p><strong>Email:</strong> {session.user.email}</p>
              <p><strong>Name:</strong> {session.user.name || 'N/A'}</p>
              <p><strong>Role:</strong> {(session.user as any).role || 'Not set'}</p>
            </div>
          )}
          {status === 'unauthenticated' && (
            <p className="text-red-600">Not authenticated. Please sign in.</p>
          )}
        </div>

        {/* Debug Info */}
        {status === 'authenticated' && (
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Debug Information</h2>
              <button
                onClick={fetchDebugInfo}
                disabled={isLoading}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                Fetch Debug Info
              </button>
            </div>

            {debugData && (
              <pre className="bg-gray-100 p-4 rounded-lg overflow-auto text-sm">
                {JSON.stringify(debugData, null, 2)}
              </pre>
            )}
          </div>
        )}

        {/* Reset Role */}
        {status === 'authenticated' && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Reset Role</h2>
            <p className="text-gray-600 mb-4">
              If you're experiencing issues with role selection, you can reset your role here.
            </p>
            
            {resetResult && (
              <div className={`mb-4 p-4 rounded-lg ${
                resetResult.startsWith('✅') ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
              }`}>
                {resetResult}
              </div>
            )}

            <button
              onClick={resetRole}
              disabled={isLoading}
              className="flex items-center gap-2 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Resetting...
                </>
              ) : (
                'Reset My Role'
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
