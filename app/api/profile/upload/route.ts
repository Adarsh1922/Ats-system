// app/api/profile/upload/route.ts
import { NextRequest, NextResponse } from "next/server";
import { requireAuth, AuthenticationError } from "@/lib/authUtils";
import clientPromise from "@/lib/mongodb";
import { ObjectId } from "mongodb";

// Max file sizes
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
const MAX_RESUME_SIZE = 10 * 1024 * 1024; // 10MB

// Allowed MIME types
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
const ALLOWED_RESUME_TYPES = ['application/pdf'];

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth();
    
    const formData = await request.formData();
    const file = (formData.get('file') || formData.get('image')) as File;
    let fileType = formData.get('type') as string;
    
    if (!fileType && formData.has('image')) {
      fileType = 'profile';
    }
    
    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }
    
    if (!fileType || !['profile', 'resume'].includes(fileType)) {
      return NextResponse.json({ error: "Invalid file type. Must be 'profile' or 'resume'" }, { status: 400 });
    }
    
    // Validate file type and size
    if (fileType === 'profile') {
      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        return NextResponse.json({ error: "Invalid image type. Allowed: JPEG, PNG, GIF, WebP" }, { status: 400 });
      }
      if (file.size > MAX_IMAGE_SIZE) {
        return NextResponse.json({ error: "Image too large. Max 5MB" }, { status: 400 });
      }
    } else {
      if (!ALLOWED_RESUME_TYPES.includes(file.type)) {
        return NextResponse.json({ error: "Invalid resume type. Only PDF allowed" }, { status: 400 });
      }
      if (file.size > MAX_RESUME_SIZE) {
        return NextResponse.json({ error: "Resume too large. Max 10MB" }, { status: 400 });
      }
    }
    
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64Data = buffer.toString('base64');
    const dataUrl = `data:${file.type};base64,${base64Data}`;
    
    const client = await clientPromise;
    const db = client.db();
    
    // Build update fields
    const updateField = fileType === 'profile'
      ? {
          image: dataUrl,          // data URL for <img src> display
          imageData: base64Data,   // raw base64 for proctoring service
          imageMimeType: file.type,
          imageUpdatedAt: new Date(),
        }
      : {
          resumeData: base64Data,
          resumeMimeType: file.type,
          resumeFileName: file.name,
          resumeUpdatedAt: new Date(),
        };

    // Also clean up any leftover local-path fields from previous strategy
    const unsetField = fileType === 'profile'
      ? { resumeUrl: "" }
      : { resumeUrl: "" };

    const result = await db.collection('userProfiles').findOneAndUpdate(
      { userId: new ObjectId(user.id) },
      {
        $set: { ...updateField, updatedAt: new Date() },
        $unset: unsetField,
      },
      { returnDocument: 'after' }
    );
    
    if (!result) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }
    
    console.log(`[Upload] ${fileType} uploaded for user ${user.id}, size: ${file.size} bytes`);
    
    return NextResponse.json({
      success: true,
      message: `${fileType === 'profile' ? 'Profile image' : 'Resume'} uploaded successfully`,
      ...(fileType === 'profile' && { imageUrl: dataUrl }),
      ...(fileType === 'resume' && { fileName: file.name }),
    });
    
  } catch (error) {
    if (error instanceof AuthenticationError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("Upload error:", error);
    return NextResponse.json({ error: "Failed to upload file" }, { status: 500 });
  }
}
