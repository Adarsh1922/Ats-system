import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import clientPromise from '@/lib/mongodb';
import { 
  requireAuth, 
  AuthenticationError, 
  validateUserIdentification,
  logUserTransaction,
  logAuthFailure 
} from '@/lib/authUtils';
import { createInterviewResult } from '@/lib/interviewResultService';

export async function POST(request: NextRequest) {
  try {
    // Require authentication - no fallback to "Unknown"
    const user = await requireAuth();
    
    // Validate user identification to prevent "Unknown" values
    validateUserIdentification(user.email, user.name);
    
    const body = await request.json();
    
    // Validate required fields
    if (!body.questions || !Array.isArray(body.questions)) {
      return NextResponse.json(
        { error: 'Invalid submission data: questions array required' },
        { status: 400 }
      );
    }

    // Connect to MongoDB
    const client = await clientPromise;
    const db = client.db('ats-dev');
    const collection = db.collection('interview_submissions');

    // Prepare submission document with authenticated user data
    const submission = {
      userId: new ObjectId(user.id), // Store as ObjectId reference
      candidateEmail: user.email,
      candidateName: user.name || 'User', // Use "User" only if name is truly null
      submittedAt: new Date(),
      timeSpent: body.timeSpent || 0,
      totalQuestions: body.totalQuestions || 0,
      answeredQuestions: body.answeredQuestions || 0,
      questions: body.questions.map((q: any) => ({
        questionId: q.questionId,
        questionNumber: q.questionNumber,
        question: q.question,
        type: q.type,
        category: q.category,
        difficulty: q.difficulty,
        points: q.points,
        answer: q.answer || '',
        status: q.status || 'not-visited',
        flagged: q.flagged || false,
      })),
      summary: {
        completionRate: body.summary?.completionRate || 0,
        totalPoints: body.summary?.totalPoints || 0,
        earnedPoints: body.summary?.earnedPoints || 0,
      },
      scoringStatus: 'pending' as const,
    };

    // Insert into database
    const result = await collection.insertOne(submission);
    const submissionId = result.insertedId.toString();

    // Log successful submission
    logUserTransaction(user.id, 'interview-submission', {
      submissionId,
      totalQuestions: submission.totalQuestions,
      answeredQuestions: submission.answeredQuestions,
      completionRate: submission.summary.completionRate,
    });

    // Get job context from session storage (if available)
    const interviewContext = body.interviewContext || {};
    const jobId = interviewContext.jobId;
    const jobTitle = interviewContext.jobTitle;
    const recruiterId = interviewContext.recruiterId;

    // Create interview result for leaderboard
    try {
      await createInterviewResult(
        submissionId, // Use submission ID as session ID
        user.id,
        user.email,
        user.name || 'User',
        submission.summary.earnedPoints, // score
        submission.summary.totalPoints, // maxScore
        submission.summary.completionRate, // completionRate
        submission.timeSpent, // timeSpent
        submission.answeredQuestions, // questionsAttempted
        submission.answeredQuestions, // questionsCorrect (will be updated by scoring)
        submission.questions, // questionResults
        new Date(Date.now() - (submission.timeSpent * 1000)), // startedAt (approximate)
        jobId,
        jobTitle,
        recruiterId
      );
      console.log('Interview result created for leaderboard');
    } catch (error) {
      console.error('Error creating interview result:', error);
      // Don't fail the submission if leaderboard entry fails
    }

    // Trigger scoring service (async - don't wait for it)
    fetch('http://localhost:8001/score-interview', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        submissionId: submissionId,
        userId: user.id,
      }),
    }).catch((err) => {
      console.error('Error triggering scoring service:', err);
      // Don't fail the submission if scoring fails
    });

    return NextResponse.json(
      {
        success: true,
        submissionId: submissionId,
        message: 'Interview submitted successfully. Scoring in progress...',
      },
      { status: 201 }
    );
  } catch (error) {
    // Handle authentication errors
    if (error instanceof AuthenticationError) {
      logAuthFailure('interview-submission', error.message);
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode }
      );
    }

    // Handle other errors
    console.error('Error submitting interview:', error);
    logAuthFailure('interview-submission', (error as Error).message);
    
    return NextResponse.json(
      { error: 'Failed to submit interview', details: (error as Error).message },
      { status: 500 }
    );
  }
}

/**
 * GET endpoint to retrieve user's interview submissions
 * Requires authentication and only returns submissions for the authenticated user
 */
export async function GET(request: NextRequest) {
  try {
    // Require authentication
    const user = await requireAuth();

    const client = await clientPromise;
    const db = client.db('ats-dev');
    const collection = db.collection('interview_submissions');

    // Only return submissions for the authenticated user (data isolation)
    const query = { userId: new ObjectId(user.id) };

    const submissions = await collection
      .find(query)
      .sort({ submittedAt: -1 })
      .limit(50)
      .toArray();

    logUserTransaction(user.id, 'fetch-interview-submissions', {
      count: submissions.length,
    });

    return NextResponse.json({
      success: true,
      count: submissions.length,
      submissions,
    });
  } catch (error) {
    // Handle authentication errors
    if (error instanceof AuthenticationError) {
      logAuthFailure('fetch-interview-submissions', error.message);
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode }
      );
    }

    console.error('Error fetching submissions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch submissions' },
      { status: 500 }
    );
  }
}
