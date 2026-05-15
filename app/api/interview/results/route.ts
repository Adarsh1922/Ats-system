import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { createInterviewResult } from '@/lib/interviewResultService';
import { getUserProfile } from '@/lib/userProfile';

// POST /api/interview/results - Save interview results
export async function POST(request: NextRequest) {
  try {
    // Get authenticated session
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized - Please sign in' }, { status: 401 });
    }

    // Get user profile
    const profile = await getUserProfile(session.user.id);

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    // Parse request body
    const body = await request.json();
    const {
      sessionId,
      score,
      maxScore,
      completionRate,
      timeSpent,
      questionsAttempted,
      questionsCorrect,
      questionResults,
      startedAt,
      jobId,
      jobTitle,
      recruiterId,
    } = body;

    // Validate required fields
    if (
      !sessionId ||
      score === undefined ||
      maxScore === undefined ||
      completionRate === undefined ||
      timeSpent === undefined
    ) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Create interview result
    const result = await createInterviewResult(
      sessionId,
      session.user.id,
      session.user.email,
      session.user.name || 'Anonymous',
      score,
      maxScore,
      completionRate,
      timeSpent,
      questionsAttempted || 0,
      questionsCorrect || 0,
      questionResults || [],
      new Date(startedAt),
      jobId,
      jobTitle,
      recruiterId
    );

    return NextResponse.json({ success: true, result }, { status: 201 });
  } catch (error) {
    console.error('Error saving interview result:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
