import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getJobsByRecruiter } from '@/lib/jobService';
import { getUserProfile } from '@/lib/userProfile';

// GET /api/jobs/recruiter - Get recruiter's jobs
export async function GET(request: NextRequest) {
  try {
    // Get authenticated session
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized - Please sign in' }, { status: 401 });
    }

    // Get user profile to verify role
    const profile = await getUserProfile(session.user.id);

    if (!profile || profile.role !== 'recruiter') {
      return NextResponse.json(
        { error: 'Forbidden - Only recruiters can access this endpoint' },
        { status: 403 }
      );
    }

    // Parse pagination
    const { searchParams } = new URL(request.url);
    const page = Number(searchParams.get('page')) || 1;
    const limit = Number(searchParams.get('limit')) || 10;

    const result = await getJobsByRecruiter(session.user.id, page, limit);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error fetching recruiter jobs:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
