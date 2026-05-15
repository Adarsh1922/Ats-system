"""
Test script to verify face_recognition is working properly
"""
import face_recognition
import numpy as np
from PIL import Image
import httpx
import os

# Test with a sample profile image URL (or use a test image)
TEST_IMAGE_URL = os.getenv("TEST_IMAGE_URL", "https://randomuser.me/api/portraits/men/1.jpg")

def test_face_recognition():
    print("Testing face_recognition library...")
    
    try:
        # Download image
        print(f"Downloading image from: {TEST_IMAGE_URL}")
        response = httpx.get(TEST_IMAGE_URL, timeout=10.0, follow_redirects=True)
        
        if response.status_code != 200:
            print(f"Failed to download: {response.status_code}")
            return False
        
        # Save to temporary file (face_recognition.load_image_file works better)
        import tempfile
        with tempfile.NamedTemporaryFile(delete=False, suffix='.jpg') as tmp_file:
            tmp_file.write(response.content)
            tmp_path = tmp_file.name
        
        print(f"Saved to temp file: {tmp_path}")
        
        try:
            # Load image using face_recognition's built-in loader
            print("Loading image with face_recognition.load_image_file()...")
            rgb_image = face_recognition.load_image_file(tmp_path)
            
            print(f"Loaded image: shape={rgb_image.shape}, dtype={rgb_image.dtype}")
            
            # Try face_recognition
            print("Running face_recognition.face_encodings()...")
            encodings = face_recognition.face_encodings(rgb_image)
        
            if len(encodings) > 0:
                print(f"✓ Success! Found {len(encodings)} face(s)")
                print(f"  Encoding shape: {encodings[0].shape}")
                return True
            else:
                print("✗ No faces found in image")
                return False
        finally:
            # Clean up temp file
            import os as os_module
            try:
                os_module.unlink(tmp_path)
            except:
                pass
            
    except Exception as e:
        print(f"✗ Error: {e}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == "__main__":
    success = test_face_recognition()
    print(f"\nTest {'PASSED' if success else 'FAILED'}")
