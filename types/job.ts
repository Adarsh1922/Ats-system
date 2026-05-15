import { ObjectId } from 'mongodb';

export type EmploymentType = 'full-time' | 'part-time' | 'contract' | 'internship';
export type WorkMode = 'remote' | 'hybrid' | 'on-site';
export type JobStatus = 'draft' | 'active' | 'closed' | 'archived';
export type Difficulty = 'easy' | 'medium' | 'hard' | 'mixed';

export interface SalaryRange {
  min: number;
  max: number;
  currency: string;
}

export interface InterviewConfig {
  duration: number; // minutes
  questionIds: string[];
  passingScore?: number;
  difficulty: Difficulty;
}

export interface JobPosting {
  _id?: ObjectId;
  recruiterId: ObjectId;
  recruiterEmail: string;
  recruiterName: string;
  companyName: string;
  
  // Job Details
  title: string;
  description: string;
  responsibilities: string[];
  requirements: string[];
  qualifications: string[];
  
  // Job Metadata
  employmentType: EmploymentType;
  workMode: WorkMode;
  location: string;
  salaryRange: SalaryRange;
  
  // Benefits & Perks
  benefits?: string[];
  
  // Interview Configuration
  interviewConfig: InterviewConfig;
  
  // Status & Metrics
  status: JobStatus;
  applicationsCount: number;
  interviewsCompleted: number;
  viewsCount: number;
  
  // Timestamps
  postedAt: Date;
  expiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateJobRequest {
  companyName: string;
  title: string;
  description: string;
  responsibilities: string[];
  requirements: string[];
  qualifications: string[];
  employmentType: EmploymentType;
  workMode: WorkMode;
  location: string;
  salaryRange: SalaryRange;
  benefits?: string[];
  interviewConfig: InterviewConfig;
  status?: JobStatus;
  expiresAt?: Date;
}

export interface UpdateJobRequest extends Partial<CreateJobRequest> {
  status?: JobStatus;
}

export interface JobFilters {
  search?: string;
  location?: string;
  employmentType?: EmploymentType[];
  workMode?: WorkMode[];
  salaryMin?: number;
  salaryMax?: number;
  status?: JobStatus;
}

export interface JobListQuery extends JobFilters {
  page?: number;
  limit?: number;
  sortBy?: 'postedAt' | 'title' | 'salaryRange.min';
  sortOrder?: 'asc' | 'desc';
}
