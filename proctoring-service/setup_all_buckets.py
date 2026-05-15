"""
Setup all required Supabase storage buckets
Run this script once to create the necessary buckets
"""
import os
from dotenv import load_dotenv
from supabase import create_client

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")  # Use service role key

def setup_buckets():
    """Create all required storage buckets"""
    if not SUPABASE_URL or not SUPABASE_KEY:
        print("Error: SUPABASE_URL and SUPABASE_KEY must be set")
        return False
    
    client = create_client(SUPABASE_URL, SUPABASE_KEY)
    
    # List of buckets to create
    buckets_config = [
        {
            "name": "user-files",
            "public": True,  # Public so profile images can be accessed
            "file_size_limit": 10485760,  # 10MB
            "allowed_mime_types": ["image/jpeg", "image/png", "image/gif", "image/webp", "image/jpg", "application/pdf"]
        },
        {
            "name": "proctoring-frames",
            "public": False,  # Private for security
            "file_size_limit": 5242880,  # 5MB
            "allowed_mime_types": ["image/jpeg", "image/png"]
        },
        {
            "name": "public-assets",
            "public": True,
            "file_size_limit": 10485760,  # 10MB
            "allowed_mime_types": ["image/jpeg", "image/png", "image/gif", "image/webp", "image/svg+xml"]
        }
    ]
    
    # Get existing buckets
    try:
        existing_buckets = client.storage.list_buckets()
        existing_names = [b.name for b in existing_buckets]
        print(f"Existing buckets: {existing_names}")
    except Exception as e:
        print(f"Error listing buckets: {e}")
        existing_names = []
    
    # Create missing buckets
    for bucket_config in buckets_config:
        bucket_name = bucket_config["name"]
        
        if bucket_name in existing_names:
            print(f"✓ Bucket '{bucket_name}' already exists")
            continue
        
        try:
            client.storage.create_bucket(
                bucket_name,
                options={
                    "public": bucket_config["public"],
                    "file_size_limit": bucket_config["file_size_limit"],
                    "allowed_mime_types": bucket_config["allowed_mime_types"]
                }
            )
            print(f"✓ Created bucket: {bucket_name}")
        except Exception as e:
            print(f"✗ Error creating bucket '{bucket_name}': {e}")
    
    print("\nBucket setup complete!")
    return True

if __name__ == "__main__":
    setup_buckets()
