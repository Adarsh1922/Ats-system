import { ObjectId } from 'mongodb';

export type ApplicationStatus =
  | 'applied'
  | 'interview-scheduled'
  | 'interview-completed'
  | 'rejected'
  | 'accepted';

export interface Application {
  _id?: ObjectId;
  candidateId: ObjectId;
  candidateEmail: string;
  candidateName: string;
  jobId: ObjectId;
  jobTitle: string;
  companyName: string;
  status: ApplicationStatus;
  appliedAt: Date;
  interviewResultId?: ObjectId;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateApplicationRequest {
  jobId: string;
}

export interface UpdateApplicationRequest {
  status?: ApplicationStatus;
  interviewResultId?: string;
  notes?: string;
}
