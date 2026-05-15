import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { setUserRole, getUserProfile, UserRole } from '@/lib/userProfile';

export async function POST(request: NextRequest) {
  try {
    // Get authenticated session
    const session = await getServerSession(authOptions);
    
    console.log('Role selection - Session:', session?.user?.id, session?.user?.email);
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized - Please sign in' },
        { status: 401 }
      );
    }
    
    // Parse request body
    const body = await request.json();
    const { role, additionalInfo } = body;
    
    console.log('Role selection - Requested role:', role);
    
    // Validate role
    if (!role || (role !== 'candidate' && role !== 'recruiter')) {
      return NextResponse.json(
        { error: 'Invalid role. Must be "candidate" or "recruiter"' },
        { status: 400 }
      );
    }
    
    // Get existing profile
    let existingProfile = await getUserProfile(session.user.id);
    
    console.log('Role selection - Existing profile:', existingProfile ? 'Found' : 'Not found', 'Role:', existingProfile?.role);
    
    // Check if user already has a role
    if (existingProfile?.role) {
      console.log('User already has role:', existingProfile.role);
      return NextResponse.json(
        { 
          error: 'User already has a role assigned',
          currentRole: existingProfile.role 
        },
        { status: 409 }
      );
    }
    
    // If profile doesn't exist, create it first
    if (!existingProfile) {
      console.log('Creating new profile for user:', session.user.id);
      const { createUserProfile } = await import('@/lib/userProfile');
      try {
        existingProfile = await createUserProfile(
          session.user.id,
          session.user.email,
          session.user.name || undefined,
          session.user.image || undefined
        );
        console.log('Profile created successfully');
      } catch (error) {
        console.error('Error creating user profile:', error);
        return NextResponse.json(
          { error: `Failed to create user profile: ${error instanceof Error ? error.message : 'Unknown error'}` },
          { status: 500 }
        );
      }
    }
    
    // Set the user role
    console.log('Setting user role to:', role);
    const updatedProfile = await setUserRole(
      session.user.id,
      role as UserRole,
      additionalInfo
    );
    
    if (!updatedProfile) {
      console.error('Failed to update profile with role');
      return NextResponse.json(
        { error: 'Failed to update user profile' },
        { status: 500 }
      );
    }
    
    console.log('Role set successfully:', updatedProfile.role);
    
    return NextResponse.json({
      success: true,
      profile: {
        role: updatedProfile.role,
        recruiterInfo: updatedProfile.recruiterInfo,
        candidateInfo: updatedProfile.candidateInfo,
      },
    });
    
  } catch (error) {
    console.error('Error setting user role:', error);
    return NextResponse.json(
      { error: `Internal server error: ${error instanceof Error ? error.message : 'Unknown error'}` },
      { status: 500 }
    );
  }
}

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
    
    // Get user profile
    const profile = await getUserProfile(session.user.id);
    
    // If profile doesn't exist, return null role (not an error)
    if (!profile) {
      return NextResponse.json({
        role: null,
        recruiterInfo: null,
        candidateInfo: null,
      });
    }
    
    return NextResponse.json({
      role: profile.role || null,
      recruiterInfo: profile.recruiterInfo,
      candidateInfo: profile.candidateInfo,
    });
    
  } catch (error) {
    console.error('Error getting user role:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
