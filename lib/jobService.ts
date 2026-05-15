import clientPromise from './mongodb';
import { ObjectId } from 'mongodb';
import { JobPosting, CreateJobRequest, UpdateJobRequest, JobFilters } from '@/types/job';

const COLLECTION_NAME = 'jobPostings';

export async function createJob(
  recruiterId: string,
  recruiterEmail: string,
  recruiterName: string,
  jobData: CreateJobRequest
): Promise<JobPosting> {
  const client = await clientPromise;
  const db = client.db();

  const newJob: JobPosting = {
    recruiterId: new ObjectId(recruiterId),
    recruiterEmail,
    recruiterName,
    ...jobData,
    status: jobData.status || 'active',
    applicationsCount: 0,
    interviewsCompleted: 0,
    viewsCount: 0,
    postedAt: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const result = await db.collection<JobPosting>(COLLECTION_NAME).insertOne(newJob);
  return { ...newJob, _id: result.insertedId };
}

export async function getJobById(jobId: string): Promise<JobPosting | null> {
  const client = await clientPromise;
  const db = client.db();

  return db.collection<JobPosting>(COLLECTION_NAME).findOne({
    _id: new ObjectId(jobId),
  });
}

export async function getJobs(
  filters: JobFilters = {},
  page: number = 1,
  limit: number = 10,
  sortBy: string = 'postedAt',
  sortOrder: 'asc' | 'desc' = 'desc'
): Promise<{ jobs: JobPosting[]; total: number; page: number; totalPages: number }> {
  const client = await clientPromise;
  const db = client.db();

  // Build query
  const query: any = {};

  // Only show active jobs by default (unless status filter is specified)
  if (!filters.status) {
    query.status = 'active';
  } else {
    query.status = filters.status;
  }

  // Text search
  if (filters.search) {
    query.$or = [
      { title: { $regex: filters.search, $options: 'i' } },
      { description: { $regex: filters.search, $options: 'i' } },
      { companyName: { $regex: filters.search, $options: 'i' } },
    ];
  }

  // Location filter
  if (filters.location) {
    query.location = { $regex: filters.location, $options: 'i' };
  }

  // Employment type filter
  if (filters.employmentType && filters.employmentType.length > 0) {
    query.employmentType = { $in: filters.employmentType };
  }

  // Work mode filter
  if (filters.workMode && filters.workMode.length > 0) {
    query.workMode = { $in: filters.workMode };
  }

  // Salary range filter
  if (filters.salaryMin !== undefined || filters.salaryMax !== undefined) {
    query['salaryRange.min'] = {};
    if (filters.salaryMin !== undefined) {
      query['salaryRange.min'].$gte = filters.salaryMin;
    }
    if (filters.salaryMax !== undefined) {
      query['salaryRange.max'] = { $lte: filters.salaryMax };
    }
  }

  // Count total matching documents
  const total = await db.collection<JobPosting>(COLLECTION_NAME).countDocuments(query);

  // Calculate pagination
  const skip = (page - 1) * limit;
  const totalPages = Math.ceil(total / limit);

  // Build sort
  const sort: any = {};
  sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

  // Fetch jobs
  const jobs = await db
    .collection<JobPosting>(COLLECTION_NAME)
    .find(query)
    .sort(sort)
    .skip(skip)
    .limit(limit)
    .toArray();

  return {
    jobs,
    total,
    page,
    totalPages,
  };
}

export async function getJobsByRecruiter(
  recruiterId: string,
  page: number = 1,
  limit: number = 10
): Promise<{ jobs: JobPosting[]; total: number; page: number; totalPages: number }> {
  const client = await clientPromise;
  const db = client.db();

  const query = { recruiterId: new ObjectId(recruiterId) };

  const total = await db.collection<JobPosting>(COLLECTION_NAME).countDocuments(query);
  const skip = (page - 1) * limit;
  const totalPages = Math.ceil(total / limit);

  const jobs = await db
    .collection<JobPosting>(COLLECTION_NAME)
    .find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .toArray();

  return {
    jobs,
    total,
    page,
    totalPages,
  };
}

export async function updateJob(
  jobId: string,
  recruiterId: string,
  updates: UpdateJobRequest
): Promise<JobPosting | null> {
  const client = await clientPromise;
  const db = client.db();

  const result = await db.collection<JobPosting>(COLLECTION_NAME).findOneAndUpdate(
    {
      _id: new ObjectId(jobId),
      recruiterId: new ObjectId(recruiterId), // Ensure ownership
    },
    {
      $set: {
        ...updates,
        updatedAt: new Date(),
      },
    },
    { returnDocument: 'after' }
  );

  return result;
}

export async function deleteJob(jobId: string, recruiterId: string): Promise<boolean> {
  const client = await clientPromise;
  const db = client.db();

  // Soft delete - archive the job instead of deleting
  const result = await db.collection<JobPosting>(COLLECTION_NAME).findOneAndUpdate(
    {
      _id: new ObjectId(jobId),
      recruiterId: new ObjectId(recruiterId), // Ensure ownership
    },
    {
      $set: {
        status: 'archived',
        updatedAt: new Date(),
      },
    }
  );

  return result !== null;
}

export async function incrementJobViews(jobId: string): Promise<void> {
  const client = await clientPromise;
  const db = client.db();

  await db.collection<JobPosting>(COLLECTION_NAME).updateOne(
    { _id: new ObjectId(jobId) },
    { $inc: { viewsCount: 1 } }
  );
}

export async function incrementJobApplications(jobId: string): Promise<void> {
  const client = await clientPromise;
  const db = client.db();

  await db.collection<JobPosting>(COLLECTION_NAME).updateOne(
    { _id: new ObjectId(jobId) },
    { $inc: { applicationsCount: 1 } }
  );
}

export async function incrementJobInterviews(jobId: string): Promise<void> {
  const client = await clientPromise;
  const db = client.db();

  await db.collection<JobPosting>(COLLECTION_NAME).updateOne(
    { _id: new ObjectId(jobId) },
    { $inc: { interviewsCompleted: 1 } }
  );
}
