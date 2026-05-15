// app/api/profile/route.ts
import { NextResponse } from "next/server";
import { 
  requireAuth, 
  AuthenticationError,
  logUserTransaction,
  logAuthFailure 
} from "@/lib/authUtils";
import { getUserProfile, getUserProfileByEmail, createUserProfile, updateUserProfile } from "@/lib/userProfile";
import clientPromise from "@/lib/mongodb";
import { ObjectId } from "mongodb";

export async function GET() {
  try {
    // Require authentication
    const user = await requireAuth();

    let profile = await getUserProfile(user.id);

    // If profile doesn't exist, create one
    if (!profile) {
      profile = await createUserProfile(
        user.id,
        user.email,
        user.name || undefined,
        user.image || undefined
      );
      
      logUserTransaction(user.id, 'profile-created', {
        email: user.email,
      });
    } else {
      logUserTransaction(user.id, 'profile-fetched');
    }

    return NextResponse.json(profile);
  } catch (error) {
    if (error instanceof AuthenticationError) {
      logAuthFailure('profile-fetch', error.message);
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }

    console.error("Error fetching profile:", error);
    return NextResponse.json(
      { error: "Failed to fetch profile" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    // Require authentication
    const user = await requireAuth();

    const updates = await request.json();
    
    // Try to update the profile
    let profile = await updateUserProfile(user.id, updates);

    // If profile doesn't exist, try to find by email (legacy profiles)
    if (!profile) {
      const profileByEmail = await getUserProfileByEmail(user.email);
      
      if (profileByEmail) {
        // Fix the userId in the existing profile
        const client = await clientPromise;
        const db = client.db();
        await db.collection('userProfiles').updateOne(
          { email: user.email },
          { $set: { userId: new ObjectId(user.id) } }
        );
        
        // Now update with the requested changes
        profile = await updateUserProfile(user.id, updates);
      } else {
        // Create new profile
        profile = await createUserProfile(
          user.id,
          user.email,
          user.name || undefined,
          user.image || undefined
        );
        
        // Now update with the requested changes
        profile = await updateUserProfile(user.id, updates);
      }
      
      logUserTransaction(user.id, 'profile-created-and-updated', {
        updatedFields: Object.keys(updates),
      });
    } else {
      logUserTransaction(user.id, 'profile-updated', {
        updatedFields: Object.keys(updates),
      });
    }

    return NextResponse.json(profile);
  } catch (error) {
    if (error instanceof AuthenticationError) {
      logAuthFailure('profile-update', error.message);
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }

    console.error("Error updating profile:", error);
    return NextResponse.json(
      { error: "Failed to update profile" },
      { status: 500 }
    );
  }
}
