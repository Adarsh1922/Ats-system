// lib/userProfile.ts
import clientPromise from "./mongodb";
import { ObjectId } from "mongodb";

export type UserRole = 'candidate' | 'recruiter';

export interface RecruiterInfo {
  companyName?: string;
  companyWebsite?: string;
  companySize?: string;
  industry?: string;
  jobsPosted: number;
  verificationStatus: 'pending' | 'verified' | 'rejected';
}

export interface CandidateInfo {
  totalInterviews: number;
  averageScore: number;
  globalRank?: number;
  applicationsSubmitted: number;
}

export interface UserProfile {
  _id?: ObjectId;
  userId: ObjectId; // Reference to the user's MongoDB _id
  email: string;
  
  // Role Management
  role?: UserRole; // 'candidate' | 'recruiter'
  recruiterInfo?: RecruiterInfo;
  candidateInfo?: CandidateInfo;
  
  // Basic Info
  name?: string;
  image?: string;
  imagePath?: string; // Supabase storage path for deletion
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
  location?: string;
  
  // Profile Summary
  summary?: string;
  
  // Education
  education?: Array<{
    degree: string;
    institution: string;
    graduationYear: string;
    cgpa?: string;
  }>;
  
  // Skills
  skills?: string[];
  
  // Experience
  experience?: Array<{
    title: string;
    company: string;
    startDate: string;
    endDate?: string;
    current: boolean;
    description: string;
  }>;
  
  // Projects
  projects?: Array<{
    title: string;
    description: string;
    technologies: string[];
    link?: string;
    startDate?: string;
    endDate?: string;
  }>;
  
  // Resume
  resumeUrl?: string;
  resumePath?: string; // Supabase storage path for deletion
  
  // Preferences
  preferences?: {
    jobType?: string[]; // Full-time, Part-time, Contract, Internship
    workMode?: string[]; // Remote, Hybrid, On-site
    expectedSalary?: string;
    noticePeriod?: string;
    preferredLocations?: string[];
  };
  
  // Languages
  languages?: Array<{
    name: string;
    proficiency: string; // Beginner, Intermediate, Advanced, Native
  }>;
  
  // Interview History (for future use)
  interviewHistory?: Array<{
    jobTitle: string;
    company: string;
    date: string;
    score: number;
    status: string;
  }>;
  
  createdAt?: Date;
  updatedAt?: Date;
}

export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  try {
    const client = await clientPromise;
    const db = client.db();
    
    // Validate ObjectId format
    if (!ObjectId.isValid(userId)) {
      console.error('Invalid ObjectId format:', userId);
      return null;
    }
    
    return db.collection<UserProfile>("userProfiles").findOne({ userId: new ObjectId(userId) });
  } catch (error) {
    console.error('Error in getUserProfile:', error);
    return null;
  }
}

export async function getUserProfileByEmail(email: string): Promise<UserProfile | null> {
  const client = await clientPromise;
  const db = client.db();
  return db.collection<UserProfile>("userProfiles").findOne({ email });
}

export async function createUserProfile(
  userId: string,
  email: string,
  name?: string,
  image?: string
): Promise<UserProfile> {
  const client = await clientPromise;
  const db = client.db();
  
  console.log('Creating user profile for userId:', userId, 'type:', typeof userId);
  
  // Validate ObjectId format
  if (!ObjectId.isValid(userId)) {
    console.error(`Invalid ObjectId format: ${userId}`);
    throw new Error(`Invalid ObjectId format: ${userId}`);
  }
  
  // Check if profile already exists by userId or email to prevent duplicates
  const existingProfile = await db.collection<UserProfile>("userProfiles").findOne({
    $or: [
      { userId: new ObjectId(userId) },
      { email: email }
    ]
  });
  
  if (existingProfile) {
    console.log('Profile already exists for user:', userId);
    return existingProfile;
  }
  
  const newProfile: UserProfile = {
    userId: new ObjectId(userId),
    email,
    name,
    image,
    education: [],
    skills: [],
    experience: [],
    projects: [],
    languages: [],
    interviewHistory: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  
  console.log('Inserting new profile for user:', userId);
  const result = await db.collection<UserProfile>("userProfiles").insertOne(newProfile);
  return { ...newProfile, _id: result.insertedId };
}

export async function updateUserProfile(
  userId: string,
  updates: Partial<UserProfile>
): Promise<UserProfile | null> {
  const client = await clientPromise;
  const db = client.db();
  
  // Remove userId and _id from updates to prevent modification
  const { userId: _, _id: __, ...safeUpdates } = updates;
  
  // Try to find and update by userId (ObjectId)
  const result = await db.collection<UserProfile>("userProfiles").findOneAndUpdate(
    { userId: new ObjectId(userId) },
    { 
      $set: { 
        ...safeUpdates, 
        updatedAt: new Date() 
      } 
    },
    { returnDocument: "after" }
  );
  
  return result;
}

export async function setUserRole(
  userId: string,
  role: UserRole,
  additionalInfo?: Partial<RecruiterInfo | CandidateInfo>
): Promise<UserProfile | null> {
  const client = await clientPromise;
  const db = client.db();
  
  // First, check if profile exists
  const existingProfile = await db.collection<UserProfile>("userProfiles").findOne({
    userId: new ObjectId(userId)
  });
  
  if (!existingProfile) {
    // Profile doesn't exist, return null so the API can handle it
    return null;
  }
  
  const updates: Partial<UserProfile> = {
    role,
    updatedAt: new Date(),
  };
  
  // Initialize role-specific info
  if (role === 'recruiter') {
    updates.recruiterInfo = {
      jobsPosted: 0,
      verificationStatus: 'pending',
      ...additionalInfo,
    };
  } else if (role === 'candidate') {
    updates.candidateInfo = {
      totalInterviews: 0,
      averageScore: 0,
      applicationsSubmitted: 0,
      ...additionalInfo,
    };
  }
  
  const result = await db.collection<UserProfile>("userProfiles").findOneAndUpdate(
    { userId: new ObjectId(userId) },
    { 
      $set: updates
    },
    { returnDocument: "after" }
  );
  
  return result;
}

export async function getUserRole(userId: string): Promise<UserRole | null> {
  const profile = await getUserProfile(userId);
  return profile?.role || null;
}
