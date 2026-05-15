"""
Local Storage Service for Proctoring Frames
Handles storing processed frames locally and fetching profile images from MongoDB
"""
import os
import base64
import json
from datetime import datetime
from typing import Optional
from pathlib import Path
import cv2
import numpy as np
import logging

from services.mongodb_service import get_mongodb_service

logger = logging.getLogger(__name__)

# Base directory for storing proctoring frames
FRAMES_BASE_DIR = os.getenv("FRAMES_BASE_DIR", "proctoring_frames")



class StorageService:
    """Service for managing local file storage and MongoDB profile images"""
    
    def __init__(self):
        """Initialize storage service"""
        self.mongodb_service = get_mongodb_service()
        self.ensure_directory_exists(FRAMES_BASE_DIR)
        logger.info(f"[Storage] Initialized with base directory: {FRAMES_BASE_DIR}")
    
    def ensure_directory_exists(self, path: str) -> None:
        """
        Ensure a directory exists, creating it if necessary
        
        Args:
            path: Directory path to create
        """
        try:
            Path(path).mkdir(parents=True, exist_ok=True)
        except Exception as e:
            logger.error(f"[Storage] Error creating directory {path}: {e}")
            raise
    
    async def fetch_profile_image_from_mongodb(self, user_id: str) -> Optional[np.ndarray]:
        """
        Fetch user profile image from MongoDB (stored as base64) and convert to numpy array.
        
        Args:
            user_id: The user's ID
            
        Returns:
            Image as numpy array or None if not found
        """
        try:
            # Returns raw bytes decoded from base64 in MongoDB
            image_data = await self.mongodb_service.get_user_profile_image(user_id)
            
            if not image_data:
                logger.warning(f"[Storage] No profile image found in MongoDB for user: {user_id}")
                return None
            
            # Decode bytes into numpy array
            nparr = np.frombuffer(image_data, np.uint8)
            image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
            
            if image is None:
                logger.error(f"[Storage] Failed to decode image for user: {user_id}")
                return None
            
            logger.info(f"[Storage] Successfully loaded profile image for user: {user_id}")
            return image
            
        except Exception as e:
            logger.error(f"[Storage] Error fetching profile image: {e}")
            return None
    
    async def save_processed_frame_locally(
        self,
        user_id: str,
        session_id: str,
        frame: np.ndarray,
        metadata: Optional[dict] = None
    ) -> Optional[str]:
        """
        Save processed frame to local file system
        
        Args:
            user_id: The user's ID
            session_id: The proctoring session ID
            frame: Frame as numpy array
            metadata: Optional metadata (warnings, etc.)
            
        Returns:
            Local file path or None if failed
        """
        try:
            # Create directory structure: proctoring_frames/{user_id}/{session_id}/
            session_dir = os.path.join(FRAMES_BASE_DIR, user_id, session_id)
            self.ensure_directory_exists(session_dir)
            
            # Generate filename with timestamp
            timestamp = datetime.utcnow().strftime("%Y%m%d_%H%M%S_%f")
            frame_filename = f"{timestamp}.jpg"
            frame_path = os.path.join(session_dir, frame_filename)
            
            # Save frame as JPEG
            success = cv2.imwrite(frame_path, frame)
            
            if not success:
                logger.error(f"[Storage] Failed to write frame to {frame_path}")
                return None
            
            # Save metadata if provided
            if metadata:
                metadata_filename = f"{timestamp}_metadata.json"
                metadata_path = os.path.join(session_dir, metadata_filename)
                
                with open(metadata_path, 'w') as f:
                    json.dump(metadata, f, indent=2)
                
                logger.info(f"[Storage] Saved frame with metadata: {frame_path}")
            else:
                logger.info(f"[Storage] Saved frame: {frame_path}")
            
            return frame_path
            
        except Exception as e:
            logger.error(f"[Storage] Error saving frame: {e}")
            return None
    
    def decode_base64_frame(self, frame_data: str) -> Optional[np.ndarray]:
        """
        Decode base64 frame data to numpy array
        
        Args:
            frame_data: Base64 encoded image string
            
        Returns:
            Image as numpy array or None if failed
        """
        try:
            # Remove data URL prefix if present
            if "," in frame_data:
                frame_data = frame_data.split(",", 1)[1]
            
            # Decode base64
            image_bytes = base64.b64decode(frame_data)
            
            # Convert to numpy array
            nparr = np.frombuffer(image_bytes, np.uint8)
            frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
            
            return frame
            
        except Exception as e:
            logger.error(f"[Storage] Error decoding frame: {e}")
            return None
    
    def get_session_frames_directory(self, user_id: str, session_id: str) -> str:
        """
        Get the directory path for a session's frames
        
        Args:
            user_id: The user's ID
            session_id: The session ID
            
        Returns:
            Directory path
        """
        return os.path.join(FRAMES_BASE_DIR, user_id, session_id)
    
    def list_session_frames(self, user_id: str, session_id: str) -> list:
        """
        List all frames for a session
        
        Args:
            user_id: The user's ID
            session_id: The session ID
            
        Returns:
            List of frame file paths
        """
        try:
            session_dir = self.get_session_frames_directory(user_id, session_id)
            
            if not os.path.exists(session_dir):
                return []
            
            # Get all .jpg files
            frames = [
                os.path.join(session_dir, f)
                for f in os.listdir(session_dir)
                if f.endswith('.jpg')
            ]
            
            return sorted(frames)
            
        except Exception as e:
            logger.error(f"[Storage] Error listing frames: {e}")
            return []
    
    def delete_session_frames(self, user_id: str, session_id: str) -> bool:
        """
        Delete all frames for a session
        
        Args:
            user_id: The user's ID
            session_id: The session ID
            
        Returns:
            True if successful, False otherwise
        """
        try:
            import shutil
            session_dir = self.get_session_frames_directory(user_id, session_id)
            
            if os.path.exists(session_dir):
                shutil.rmtree(session_dir)
                logger.info(f"[Storage] Deleted frames directory: {session_dir}")
                return True
            else:
                logger.warning(f"[Storage] Directory not found: {session_dir}")
                return False
                
        except Exception as e:
            logger.error(f"[Storage] Error deleting frames: {e}")
            return False


# Global instance
_storage_service: Optional[StorageService] = None


def get_storage_service() -> StorageService:
    """Get or create storage service instance"""
    global _storage_service
    if _storage_service is None:
        _storage_service = StorageService()
    return _storage_service