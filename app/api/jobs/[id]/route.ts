import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getJobById, updateJob, deleteJob, incrementJobViews } from '@/lib/jobService';
import { getUserProfile } from '@/lib/userProfile';
import { UpdateJobRequest } from '@/types/job';

// GET /api/jobs/[id] - Get job details
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const job = await getJobById(params.id);

    if (!job) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    // Increment view count
    await incrementJobViews(params.id);

    return NextResponse.json({ job });
  } catch (error) {
    console.error('Error fetching job:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// PUT /api/jobs/[id] - Update job (recruiter only, must own job)
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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
        { error: 'Forbidden - Only recruiters can update jobs' },
        { status: 403 }
      );
    }

    // Parse request body
    const body: UpdateJobRequest = await request.json();

    // Update job (ownership is verified in updateJob function)
    const updatedJob = await updateJob(params.id, session.user.id, body);

    if (!updatedJob) {
      return NextResponse.json(
        { error: 'Job not found or you do not have permission to update it' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, job: updatedJob });
  } catch (error) {
    console.error('Error updating job:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE /api/jobs/[id] - Delete job (recruiter only, must own job)
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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
        { error: 'Forbidden - Only recruiters can delete jobs' },
        { status: 403 }
      );
    }

    // Delete job (soft delete - archives it)
    const success = await deleteJob(params.id, session.user.id);

    if (!success) {
      return NextResponse.json(
        { error: 'Job not found or you do not have permission to delete it' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, message: 'Job archived successfully' });
  } catch (error) {
    console.error('Error deleting job:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
