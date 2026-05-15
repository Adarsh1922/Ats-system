// Interview Question Types
export interface Question {
  id: string;
  questionNumber: number;
  question: string;
  type: 'multiple-choice' | 'coding' | 'text';
  options?: string[]; // For multiple choice
  correctAnswer?: string | number; // For validation (won't show to user)
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  points: number;
}

export interface Answer {
  questionId: string;
  answer: string;
  submittedAt?: number;
  timeSpent?: number; // in seconds
}

export type QuestionStatus = 'not-visited' | 'visited' | 'answered' | 'marked-for-review';

export interface QuestionState {
  questionId: string;
  status: QuestionStatus;
  answer?: string;
  flagged: boolean;
  timeSpent: number;
}

export interface InterviewSession {
  sessionId: string;
  candidateName: string;
  startTime: number;
  duration: number; // in minutes
  questions: Question[];
  answers: Record<string, Answer>;
  questionStates: Record<string, QuestionState>;
  currentQuestionIndex: number;
  
  // Job context
  jobId?: string;
  jobTitle?: string;
  recruiterId?: string;
}

export interface TimerState {
  timeRemaining: number; // in seconds
  isRunning: boolean;
  isPaused: boolean;
}

export interface InterviewSubmission {
  candidateEmail?: string;
  candidateName?: string;
  submittedAt: Date;
  timeSpent: number; // in seconds
  totalQuestions: number;
  answeredQuestions: number;
  questions: Array<{
    questionId: string;
    questionNumber: number;
    question: string;
    type: string;
    category: string;
    difficulty: string;
    points: number;
    answer?: string;
    status: QuestionStatus;
    flagged: boolean;
  }>;
  summary: {
    completionRate: number;
    totalPoints: number;
    earnedPoints?: number;
  };
  
  // Job context
  jobId?: string;
  jobTitle?: string;
  recruiterId?: string;
}
