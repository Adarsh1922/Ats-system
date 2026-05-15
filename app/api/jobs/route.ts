import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { createJob, getJobs } from '@/lib/jobService';
import { getUserProfile } from '@/lib/userProfile';
import { CreateJobRequest, JobFilters } from '@/types/job';

// GET /api/jobs - List jobs with filters
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    // Parse filters
    const filters: JobFilters = {
      search: searchParams.get('search') || undefined,
      location: searchParams.get('location') || undefined,
      employmentType: searchParams.get('employmentType')?.split(',') as any,
      workMode: searchParams.get('workMode')?.split(',') as any,
      salaryMin: searchParams.get('salaryMin') ? Number(searchParams.get('salaryMin')) : undefined,
      salaryMax: searchParams.get('salaryMax') ? Number(searchParams.get('salaryMax')) : undefined,
    };

    // Parse pagination
    const page = Number(searchParams.get('page')) || 1;
    const limit = Number(searchParams.get('limit')) || 10;
    const sortBy = searchParams.get('sortBy') || 'postedAt';
    const sortOrder = (searchParams.get('sortOrder') || 'desc') as 'asc' | 'desc';

    const result = await getJobs(filters, page, limit, sortBy, sortOrder);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error fetching jobs:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST /api/jobs - Create new job (recruiter only)
export async function POST(request: NextRequest) {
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
        { error: 'Forbidden - Only recruiters can create jobs' },
        { status: 403 }
      );
    }

    // Parse request body
    const body: CreateJobRequest = await request.json();

    // Validate required fields
    if (!body.title || !body.description || !body.companyName) {
      return NextResponse.json(
        { error: 'Missing required fields: title, description, companyName' },
        { status: 400 }
      );
    }

    // Create job
    const job = await createJob(
      session.user.id,
      session.user.email,
      session.user.name || 'Anonymous',
      body
    );

    return NextResponse.json({ success: true, job }, { status: 201 });
  } catch (error) {
    console.error('Error creating job:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
