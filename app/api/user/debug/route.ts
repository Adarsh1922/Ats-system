import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getUserProfile } from '@/lib/userProfile';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

// Debug endpoint to check user state
export async function GET(request: NextRequest) {
  try {
    // Get authenticated session
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized - Please sign in' },
        { status: 401 }
      );
    }
    
    const client = await clientPromise;
    const db = client.db();
    
    // Get user from users collection
    const user = await db.collection('users').findOne({ 
      _id: new ObjectId(session.user.id) 
    });
    
    // Get user profile
    const profile = await getUserProfile(session.user.id);
    
    return NextResponse.json({
      session: {
        userId: session.user.id,
        email: session.user.email,
        name: session.user.name,
        role: (session.user as any).role,
      },
      user: user ? {
        _id: user._id.toString(),
        email: user.email,
        name: user.name,
      } : null,
      profile: profile ? {
        _id: profile._id?.toString(),
        userId: profile.userId.toString(),
        email: profile.email,
        role: profile.role,
        hasRecruiterInfo: !!profile.recruiterInfo,
        hasCandidateInfo: !!profile.candidateInfo,
      } : null,
      checks: {
        userIdIsValid: ObjectId.isValid(session.user.id),
        userIdLength: session.user.id.length,
        profileExists: !!profile,
        hasRole: !!profile?.role,
      }
    });
    
  } catch (error) {
    console.error('Error in debug endpoint:', error);
    return NextResponse.json(
      { 
        error: `Internal server error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        stack: error instanceof Error ? error.stack : undefined
      },
      { status: 500 }
    );
  }
}
