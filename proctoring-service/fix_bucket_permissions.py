"""
Fix Supabase bucket permissions
Run this if you're getting 400 errors when accessing files
"""
import os
from dotenv import load_dotenv
from supabase import create_client

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")  # Use service role key

def fix_bucket_permissions():
    """Update bucket to be public"""
    if not SUPABASE_URL or not SUPABASE_KEY:
        print("Error: SUPABASE_URL and SUPABASE_KEY must be set")
        return False
    
    client = create_client(SUPABASE_URL, SUPABASE_KEY)
    
    bucket_name = "user-files"
    
    try:
        # Update bucket to be public
        print(f"Updating bucket '{bucket_name}' to be public...")
        
        client.storage.update_bucket(
            bucket_name,
            public=True,
            file_size_limit=10485760,
            allowed_mime_types=["image/jpeg", "image/png", "image/gif", "image/webp", "image/jpg", "application/pdf"]
        )
        
        print(f"✓ Bucket '{bucket_name}' is now public")
        print(f"\nYou can now access files at:")
        print(f"{SUPABASE_URL}/storage/v1/object/public/{bucket_name}/...")
        
        return True
        
    except Exception as e:
        print(f"✗ Error updating bucket: {e}")
        print("\nYou may need to:")
        print("1. Go to Supabase Dashboard > Storage")
        print("2. Click on 'user-files' bucket")
        print("3. Go to 'Configuration' tab")
        print("4. Enable 'Public bucket'")
        return False

if __name__ == "__main__":
    fix_bucket_permissions()
