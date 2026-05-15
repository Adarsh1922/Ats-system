import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { checkApplicationExists } from '@/lib/applicationService';

// GET /api/applications/check?jobId=xxx - Check if candidate has applied
export async function GET(request: NextRequest) {
  try {
    // Get authenticated session
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized - Please sign in' }, { status: 401 });
    }

    // Parse query params
    const { searchParams } = new URL(request.url);
    const jobId = searchParams.get('jobId');

    if (!jobId) {
      return NextResponse.json({ error: 'Missing required parameter: jobId' }, { status: 400 });
    }

    const hasApplied = await checkApplicationExists(session.user.id, jobId);

    return NextResponse.json({ hasApplied });
  } catch (error) {
    console.error('Error checking application:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
