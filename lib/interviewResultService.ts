import clientPromise from './mongodb';
import { ObjectId } from 'mongodb';
import { InterviewResult } from '@/types/interviewResult';
import { incrementJobInterviews } from './jobService';
import { updateApplicationStatus } from './applicationService';

const COLLECTION_NAME = 'interviewResults';

export async function createInterviewResult(
  sessionId: string,
  candidateId: string,
  candidateEmail: string,
  candidateName: string,
  score: number,
  maxScore: number,
  completionRate: number,
  timeSpent: number,
  questionsAttempted: number,
  questionsCorrect: number,
  questionResults: any[],
  startedAt: Date,
  jobId?: string,
  jobTitle?: string,
  recruiterId?: string
): Promise<InterviewResult> {
  const client = await clientPromise;
  const db = client.db();

  const percentageScore = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;

  const newResult: InterviewResult = {
    sessionId,
    candidateId: new ObjectId(candidateId),
    candidateEmail,
    candidateName,
    jobId: jobId ? new ObjectId(jobId) : undefined,
    jobTitle,
    recruiterId: recruiterId ? new ObjectId(recruiterId) : undefined,
    score,
    maxScore,
    percentageScore,
    completionRate,
    timeSpent,
    questionsAttempted,
    questionsCorrect,
    questionResults,
    startedAt,
    completedAt: new Date(),
    createdAt: new Date(),
  };

  const result = await db.collection<InterviewResult>(COLLECTION_NAME).insertOne(newResult);

  // If this is for a job, increment the job's interview count
  if (jobId) {
    await incrementJobInterviews(jobId);
    
    // Update application status
    await updateApplicationStatus(
      candidateId,
      jobId,
      'interview-completed',
      result.insertedId.toString()
    );
  }

  return { ...newResult, _id: result.insertedId };
}

export async function getInterviewResultById(resultId: string): Promise<InterviewResult | null> {
  const client = await clientPromise;
  const db = client.db();

  return db.collection<InterviewResult>(COLLECTION_NAME).findOne({
    _id: new ObjectId(resultId),
  });
}

export async function getInterviewResultsByCandidate(
  candidateId: string,
  page: number = 1,
  limit: number = 10
): Promise<{ results: InterviewResult[]; total: number; page: number; totalPages: number }> {
  const client = await clientPromise;
  const db = client.db();

  const query = { candidateId: new ObjectId(candidateId) };

  const total = await db.collection<InterviewResult>(COLLECTION_NAME).countDocuments(query);
  const skip = (page - 1) * limit;
  const totalPages = Math.ceil(total / limit);

  const results = await db
    .collection<InterviewResult>(COLLECTION_NAME)
    .find(query)
    .sort({ completedAt: -1 })
    .skip(skip)
    .limit(limit)
    .toArray();

  return {
    results,
    total,
    page,
    totalPages,
  };
}

export async function getInterviewResultsByJob(
  jobId: string,
  page: number = 1,
  limit: number = 100
): Promise<{ results: InterviewResult[]; total: number; page: number; totalPages: number }> {
  const client = await clientPromise;
  const db = client.db();

  const query = { jobId: new ObjectId(jobId) };

  const total = await db.collection<InterviewResult>(COLLECTION_NAME).countDocuments(query);
  const skip = (page - 1) * limit;
  const totalPages = Math.ceil(total / limit);

  const results = await db
    .collection<InterviewResult>(COLLECTION_NAME)
    .find(query)
    .sort({ score: -1, completedAt: -1 }) // Sort by score descending
    .skip(skip)
    .limit(limit)
    .toArray();

  return {
    results,
    total,
    page,
    totalPages,
  };
}

export async function getGlobalLeaderboard(
  page: number = 1,
  limit: number = 100
): Promise<{ results: any[]; total: number; page: number; totalPages: number }> {
  const client = await clientPromise;
  const db = client.db();

  // Aggregate to get candidate statistics
  const pipeline = [
    {
      $group: {
        _id: '$candidateId',
        candidateName: { $first: '$candidateName' },
        candidateEmail: { $first: '$candidateEmail' },
        totalInterviews: { $sum: 1 },
        averageScore: { $avg: '$percentageScore' },
        totalScore: { $sum: '$score' },
        maxPossibleScore: { $sum: '$maxScore' },
      },
    },
    {
      $sort: { averageScore: -1, totalScore: -1 },
    },
  ];

  const results = await db
    .collection<InterviewResult>(COLLECTION_NAME)
    .aggregate(pipeline)
    .toArray();

  const total = results.length;
  const skip = (page - 1) * limit;
  const totalPages = Math.ceil(total / limit);

  const paginatedResults = results.slice(skip, skip + limit);

  return {
    results: paginatedResults,
    total,
    page,
    totalPages,
  };
}

export async function getCandidateStats(candidateId: string): Promise<{
  totalInterviews: number;
  averageScore: number;
  highestScore: number;
  globalRank?: number;
}> {
  const client = await clientPromise;
  const db = client.db();

  const results = await db
    .collection<InterviewResult>(COLLECTION_NAME)
    .find({ candidateId: new ObjectId(candidateId) })
    .toArray();

  if (results.length === 0) {
    return {
      totalInterviews: 0,
      averageScore: 0,
      highestScore: 0,
    };
  }

  const totalInterviews = results.length;
  const averageScore = results.reduce((sum, r) => sum + r.percentageScore, 0) / totalInterviews;
  const highestScore = Math.max(...results.map((r) => r.percentageScore));

  return {
    totalInterviews,
    averageScore: Math.round(averageScore),
    highestScore,
  };
}
