"""
Supabase storage operations for proctoring frames
"""
import os
import base64
from datetime import datetime
from typing import Optional
from supabase import create_client, Client
from dotenv import load_dotenv
import uuid

load_dotenv()

# Supabase configuration
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")
BUCKET_NAME = os.getenv("SUPABASE_BUCKET", "proctoring-frames")

# Initialize Supabase client
supabase: Optional[Client] = None

def get_supabase_client() -> Client:
    """Get or create Supabase client"""
    global supabase
    if supabase is None:
        if not SUPABASE_URL or not SUPABASE_KEY:
            raise ValueError("Supabase URL and Key must be set in environment variables")
        supabase = create_client(SUPABASE_URL, SUPABASE_KEY)
    return supabase


def ensure_bucket_exists() -> bool:
    """Ensure the proctoring bucket exists"""
    try:
        client = get_supabase_client()
        # Try to get bucket info
        buckets = client.storage.list_buckets()
        bucket_names = [b.name for b in buckets]
        
        if BUCKET_NAME not in bucket_names:
            # Create bucket if it doesn't exist
            client.storage.create_bucket(
                BUCKET_NAME,
                options={
                    "public": False,
                    "file_size_limit": 5242880,  # 5MB
                    "allowed_mime_types": ["image/jpeg", "image/png"]
                }
            )
            print(f"[Storage] Created bucket: {BUCKET_NAME}")
        return True
    except Exception as e:
        print(f"[Storage] Error ensuring bucket exists: {e}")
        return False


def upload_frame(
    session_id: str,
    frame_data: str,
    warning_type: Optional[str] = None
) -> Optional[str]:
    """
    Upload a frame to Supabase storage
    
    Args:
        session_id: The proctoring session ID
        frame_data: Base64 encoded image data
        warning_type: Optional warning type for categorization
    
    Returns:
        Public URL of the uploaded frame or None if failed
    """
    try:
        client = get_supabase_client()
        
        # Decode base64 data
        image_bytes = base64.b64decode(frame_data)
        
        # Generate unique filename
        timestamp = datetime.utcnow().strftime("%Y%m%d_%H%M%S_%f")
        frame_id = str(uuid.uuid4())[:8]
        
        if warning_type:
            filename = f"{session_id}/warnings/{warning_type}_{timestamp}_{frame_id}.jpg"
        else:
            filename = f"{session_id}/frames/{timestamp}_{frame_id}.jpg"
        
        # Upload to Supabase
        result = client.storage.from_(BUCKET_NAME).upload(
            path=filename,
            file=image_bytes,
            file_options={"content-type": "image/jpeg"}
        )
        
        # Get public URL
        url_result = client.storage.from_(BUCKET_NAME).get_public_url(filename)
        
        print(f"[Storage] Uploaded frame: {filename}")
        return url_result
        
    except Exception as e:
        print(f"[Storage] Error uploading frame: {e}")
        return None


def delete_session_frames(session_id: str) -> bool:
    """Delete all frames for a session"""
    try:
        client = get_supabase_client()
        
        # List all files in session folder
        files = client.storage.from_(BUCKET_NAME).list(session_id)
        
        if files:
            # Delete all files
            file_paths = [f"{session_id}/{f['name']}" for f in files]
            client.storage.from_(BUCKET_NAME).remove(file_paths)
            print(f"[Storage] Deleted {len(file_paths)} frames for session {session_id}")
        
        return True
    except Exception as e:
        print(f"[Storage] Error deleting session frames: {e}")
        return False


def get_session_frame_urls(session_id: str) -> list:
    """Get all frame URLs for a session"""
    try:
        client = get_supabase_client()
        
        # List all files in session folder
        files = client.storage.from_(BUCKET_NAME).list(f"{session_id}/warnings")
        
        urls = []
        for f in files:
            url = client.storage.from_(BUCKET_NAME).get_public_url(
                f"{session_id}/warnings/{f['name']}"
            )
            urls.append(url)
        
        return urls
    except Exception as e:
        print(f"[Storage] Error getting frame URLs: {e}")
        return []
