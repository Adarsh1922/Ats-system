import { ObjectId } from 'mongodb';

export interface QuestionResult {
  questionId: string;
  correct: boolean;
  points: number;
  earnedPoints: number;
}

export interface InterviewResult {
  _id?: ObjectId;
  sessionId: string;
  candidateId: ObjectId;
  candidateEmail: string;
  candidateName: string;
  
  // Job Context
  jobId?: ObjectId;
  jobTitle?: string;
  recruiterId?: ObjectId;
  
  // Performance Metrics
  score: number;
  maxScore: number;
  percentageScore: number;
  completionRate: number;
  timeSpent: number; // seconds
  
  // Question-level data
  questionsAttempted: number;
  questionsCorrect: number;
  questionResults: QuestionResult[];
  
  // Timestamps
  startedAt: Date;
  completedAt: Date;
  createdAt: Date;
}
