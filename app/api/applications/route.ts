import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { createApplication, getApplicationsByCandidate } from '@/lib/applicationService';
import { getJobById } from '@/lib/jobService';
import { getUserProfile } from '@/lib/userProfile';

// POST /api/applications - Create new application
export async function POST(request: NextRequest) {
  try {
    // Get authenticated session
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized - Please sign in' }, { status: 401 });
    }

    // Get user profile to verify role
    const profile = await getUserProfile(session.user.id);

    if (!profile || profile.role !== 'candidate') {
      return NextResponse.json(
        { error: 'Forbidden - Only candidates can apply to jobs' },
        { status: 403 }
      );
    }

    // Parse request body
    const body = await request.json();
    const { jobId } = body;

    if (!jobId) {
      return NextResponse.json({ error: 'Missing required field: jobId' }, { status: 400 });
    }

    // Get job details
    const job = await getJobById(jobId);

    if (!job) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    if (job.status !== 'active') {
      return NextResponse.json({ error: 'This job is no longer accepting applications' }, { status: 400 });
    }

    // Create application
    const application = await createApplication(
      session.user.id,
      session.user.email,
      session.user.name || 'Anonymous',
      jobId,
      job.title,
      job.companyName
    );

    return NextResponse.json({ success: true, application }, { status: 201 });
  } catch (error: any) {
    console.error('Error creating application:', error);
    
    if (error.message === 'You have already applied to this job') {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }

    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// GET /api/applications - Get candidate's applications
export async function GET(request: NextRequest) {
  try {
    // Get authenticated session
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized - Please sign in' }, { status: 401 });
    }

    // Get user profile to verify role
    const profile = await getUserProfile(session.user.id);

    if (!profile || profile.role !== 'candidate') {
      return NextResponse.json(
        { error: 'Forbidden - Only candidates can view their applications' },
        { status: 403 }
      );
    }

    // Parse pagination
    const { searchParams } = new URL(request.url);
    const page = Number(searchParams.get('page')) || 1;
    const limit = Number(searchParams.get('limit')) || 10;

    const result = await getApplicationsByCandidate(session.user.id, page, limit);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error fetching applications:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
