import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getInterviewResultsByJob } from '@/lib/interviewResultService';
import { getJobById } from '@/lib/jobService';

// GET /api/leaderboard/job/[jobId] - Get job-specific leaderboard
export async function GET(
  request: NextRequest,
  { params }: { params: { jobId: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    // Check if job exists
    const job = await getJobById(params.jobId);

    if (!job) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    // If user is authenticated and is the recruiter, allow access
    // Otherwise, only show if job is public (for now, we'll allow all)
    
    const { searchParams } = new URL(request.url);
    const page = Number(searchParams.get('page')) || 1;
    const limit = Number(searchParams.get('limit')) || 100;

    const result = await getInterviewResultsByJob(params.jobId, page, limit);

    // Add rank to each entry
    const leaderboard = result.results.map((entry, index) => ({
      ...entry,
      rank: index + 1,
    }));

    return NextResponse.json({
      ...result,
      results: leaderboard,
      job: {
        title: job.title,
        companyName: job.companyName,
      },
    });
  } catch (error) {
    console.error('Error fetching job leaderboard:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
