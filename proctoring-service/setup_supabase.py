"""
Setup script for Supabase storage bucket
Run this once to create the proctoring-frames bucket
"""
import os
from dotenv import load_dotenv
from supabase import create_client

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")
BUCKET_NAME = os.getenv("SUPABASE_BUCKET", "proctoring-frames")


def setup_bucket():
    """Create the proctoring bucket if it doesn't exist"""
    if not SUPABASE_URL or not SUPABASE_KEY:
        print("Error: SUPABASE_URL and SUPABASE_KEY must be set in .env")
        return False
    
    print(f"Connecting to Supabase: {SUPABASE_URL}")
    client = create_client(SUPABASE_URL, SUPABASE_KEY)
    
    # List existing buckets
    print("Checking existing buckets...")
    buckets = client.storage.list_buckets()
    bucket_names = [b.name for b in buckets]
    print(f"Found buckets: {bucket_names}")
    
    if BUCKET_NAME in bucket_names:
        print(f"Bucket '{BUCKET_NAME}' already exists!")
        return True
    
    # Create bucket
    print(f"Creating bucket '{BUCKET_NAME}'...")
    try:
        result = client.storage.create_bucket(
            BUCKET_NAME,
            options={
                "public": True,  # Make public for easy access to frame URLs
                "file_size_limit": 5242880,  # 5MB max
                "allowed_mime_types": ["image/jpeg", "image/png"]
            }
        )
        print(f"Bucket created successfully!")
        print(f"Result: {result}")
        return True
    except Exception as e:
        print(f"Error creating bucket: {e}")
        return False


def test_upload():
    """Test uploading a sample image"""
    import base64
    
    client = create_client(SUPABASE_URL, SUPABASE_KEY)
    
    # Create a simple test image (1x1 red pixel)
    test_data = base64.b64decode(
        "/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRof"
        "Hh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwh"
        "MjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAAR"
        "CAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAn/xAAUEAEAAAAAAAAAAAAAAAAA"
        "AAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMB"
        "AAIRAxEAPwCwAB//2Q=="
    )
    
    print("Testing upload...")
    try:
        result = client.storage.from_(BUCKET_NAME).upload(
            path="test/test_image.jpg",
            file=test_data,
            file_options={"content-type": "image/jpeg"}
        )
        print(f"Upload successful!")
        
        # Get public URL
        url = client.storage.from_(BUCKET_NAME).get_public_url("test/test_image.jpg")
        print(f"Public URL: {url}")
        
        # Clean up test file
        client.storage.from_(BUCKET_NAME).remove(["test/test_image.jpg"])
        print("Test file cleaned up")
        
        return True
    except Exception as e:
        print(f"Upload test failed: {e}")
        return False


if __name__ == "__main__":
    print("=" * 50)
    print("Supabase Storage Setup")
    print("=" * 50)
    
    if setup_bucket():
        print("\n" + "=" * 50)
        print("Testing upload functionality...")
        print("=" * 50)
        test_upload()
    
    print("\n" + "=" * 50)
    print("Setup complete!")
    print("=" * 50)
