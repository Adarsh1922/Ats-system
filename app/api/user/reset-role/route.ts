import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

// This endpoint allows resetting a user's role (for development/testing)
export async function POST(request: NextRequest) {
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
    
    // Remove role from user profile
    const result = await db.collection('userProfiles').updateOne(
      { userId: new ObjectId(session.user.id) },
      { 
        $unset: { 
          role: "",
          recruiterInfo: "",
          candidateInfo: ""
        },
        $set: {
          updatedAt: new Date()
        }
      }
    );
    
    if (result.matchedCount === 0) {
      return NextResponse.json(
        { error: 'User profile not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      message: 'Role reset successfully. You can now select a new role.',
    });
    
  } catch (error) {
    console.error('Error resetting user role:', error);
    return NextResponse.json(
      { error: `Internal server error: ${error instanceof Error ? error.message : 'Unknown error'}` },
      { status: 500 }
    );
  }
}
