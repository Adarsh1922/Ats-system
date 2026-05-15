import clientPromise from './mongodb';
import { ObjectId } from 'mongodb';
import { Application, ApplicationStatus } from '@/types/application';
import { incrementJobApplications } from './jobService';

const COLLECTION_NAME = 'applications';

export async function createApplication(
  candidateId: string,
  candidateEmail: string,
  candidateName: string,
  jobId: string,
  jobTitle: string,
  companyName: string
): Promise<Application> {
  const client = await clientPromise;
  const db = client.db();

  // Check if application already exists
  const existingApplication = await db.collection<Application>(COLLECTION_NAME).findOne({
    candidateId: new ObjectId(candidateId),
    jobId: new ObjectId(jobId),
  });

  if (existingApplication) {
    throw new Error('You have already applied to this job');
  }

  const newApplication: Application = {
    candidateId: new ObjectId(candidateId),
    candidateEmail,
    candidateName,
    jobId: new ObjectId(jobId),
    jobTitle,
    companyName,
    status: 'applied',
    appliedAt: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const result = await db.collection<Application>(COLLECTION_NAME).insertOne(newApplication);

  // Increment job applications count
  await incrementJobApplications(jobId);

  return { ...newApplication, _id: result.insertedId };
}

export async function getApplicationById(applicationId: string): Promise<Application | null> {
  const client = await clientPromise;
  const db = client.db();

  return db.collection<Application>(COLLECTION_NAME).findOne({
    _id: new ObjectId(applicationId),
  });
}

export async function getApplicationsByCandidate(
  candidateId: string,
  page: number = 1,
  limit: number = 10
): Promise<{ applications: Application[]; total: number; page: number; totalPages: number }> {
  const client = await clientPromise;
  const db = client.db();

  const query = { candidateId: new ObjectId(candidateId) };

  const total = await db.collection<Application>(COLLECTION_NAME).countDocuments(query);
  const skip = (page - 1) * limit;
  const totalPages = Math.ceil(total / limit);

  const applications = await db
    .collection<Application>(COLLECTION_NAME)
    .find(query)
    .sort({ appliedAt: -1 })
    .skip(skip)
    .limit(limit)
    .toArray();

  return {
    applications,
    total,
    page,
    totalPages,
  };
}

export async function getApplicationsByJob(
  jobId: string,
  page: number = 1,
  limit: number = 10
): Promise<{ applications: Application[]; total: number; page: number; totalPages: number }> {
  const client = await clientPromise;
  const db = client.db();

  const query = { jobId: new ObjectId(jobId) };

  const total = await db.collection<Application>(COLLECTION_NAME).countDocuments(query);
  const skip = (page - 1) * limit;
  const totalPages = Math.ceil(total / limit);

  const applications = await db
    .collection<Application>(COLLECTION_NAME)
    .find(query)
    .sort({ appliedAt: -1 })
    .skip(skip)
    .limit(limit)
    .toArray();

  return {
    applications,
    total,
    page,
    totalPages,
  };
}

export async function checkApplicationExists(
  candidateId: string,
  jobId: string
): Promise<boolean> {
  const client = await clientPromise;
  const db = client.db();

  const application = await db.collection<Application>(COLLECTION_NAME).findOne({
    candidateId: new ObjectId(candidateId),
    jobId: new ObjectId(jobId),
  });

  return application !== null;
}

export async function updateApplication(
  applicationId: string,
  candidateId: string,
  updates: {
    status?: ApplicationStatus;
    interviewResultId?: string;
    notes?: string;
  }
): Promise<Application | null> {
  const client = await clientPromise;
  const db = client.db();

  const updateData: any = {
    ...updates,
    updatedAt: new Date(),
  };

  if (updates.interviewResultId) {
    updateData.interviewResultId = new ObjectId(updates.interviewResultId);
  }

  const result = await db.collection<Application>(COLLECTION_NAME).findOneAndUpdate(
    {
      _id: new ObjectId(applicationId),
      candidateId: new ObjectId(candidateId), // Ensure ownership
    },
    {
      $set: updateData,
    },
    { returnDocument: 'after' }
  );

  return result;
}

export async function updateApplicationStatus(
  candidateId: string,
  jobId: string,
  status: ApplicationStatus,
  interviewResultId?: string
): Promise<Application | null> {
  const client = await clientPromise;
  const db = client.db();

  const updateData: any = {
    status,
    updatedAt: new Date(),
  };

  if (interviewResultId) {
    updateData.interviewResultId = new ObjectId(interviewResultId);
  }

  const result = await db.collection<Application>(COLLECTION_NAME).findOneAndUpdate(
    {
      candidateId: new ObjectId(candidateId),
      jobId: new ObjectId(jobId),
    },
    {
      $set: updateData,
    },
    { returnDocument: 'after' }
  );

  return result;
}
