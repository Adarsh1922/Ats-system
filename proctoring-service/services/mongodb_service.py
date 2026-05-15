"""
MongoDB Service for Profile Picture Storage
Handles storing and retrieving user profile pictures from MongoDB
"""
import os
import base64
from typing import Optional, Dict
from motor.motor_asyncio import AsyncIOMotorClient
from pymongo.errors import PyMongoError
from dotenv import load_dotenv
import logging

load_dotenv()

logger = logging.getLogger(__name__)

# MongoDB configuration
MONGODB_URI = os.getenv("MONGODB_URI")
DATABASE_NAME = os.getenv("DATABASE_NAME", "test")
USER_PROFILES_COLLECTION = "userProfiles"


class MongoDBService:
    """Service for managing profile pictures in MongoDB"""
    
    def __init__(self):
        """Initialize MongoDB client"""
        if not MONGODB_URI:
            raise ValueError("MONGODB_URI must be set in environment variables")
        
        self.client = AsyncIOMotorClient(MONGODB_URI)
        self.db = self.client[DATABASE_NAME]
        self.user_profiles_collection = self.db[USER_PROFILES_COLLECTION]
        logger.info(f"[MongoDB] Connected to database: {DATABASE_NAME}")
    
    async def get_user_profile_image(self, user_id: str) -> Optional[bytes]:
        """
        Fetch user profile image binary data from MongoDB.
        Reads the base64-encoded imageData field
        (stored by the Next.js upload route) and returns raw bytes.
        
        Args:
            user_id: The user's ID
            
        Returns:
            Binary image data or None if not found
        """
        try:
            from bson import ObjectId
            
            logger.info(f"[MongoDB] Fetching profile for user_id: {user_id}")
            
            profile = await self.user_profiles_collection.find_one(
                {"userId": ObjectId(user_id)},
                {"imageData": 1, "image": 1, "email": 1}
            )
            
            if not profile:
                logger.warning(f"[MongoDB] No profile found for user: {user_id}")
                return None
            
            logger.info(f"[MongoDB] Profile found for {profile.get('email', 'unknown')}")
            
            # imageData = raw base64 string, image = data URL prefix + base64
            profile_image = profile.get("imageData") or profile.get("image")
            
            if not profile_image:
                logger.warning(f"[MongoDB] Profile exists but no image data found for user: {user_id}")
                return None
            
            # Skip external URLs (e.g. Google OAuth avatar)
            if isinstance(profile_image, str) and (
                profile_image.startswith("http://") or profile_image.startswith("https://")
            ):
                logger.warning(f"[MongoDB] Profile has external URL, skipping: {profile_image[:60]}...")
                return None
            
            # Skip relative filesystem paths from the old local-storage strategy
            if isinstance(profile_image, str) and profile_image.startswith("/uploads"):
                logger.warning(f"[MongoDB] Profile still has local path; re-upload the profile picture.")
                return None

            if isinstance(profile_image, bytes):
                return profile_image
            
            if isinstance(profile_image, str):
                try:
                    # Strip data URL prefix if present: "data:image/jpeg;base64,<data>"
                    if profile_image.startswith("data:image"):
                        profile_image = profile_image.split(",", 1)[1]
                    return base64.b64decode(profile_image)
                except Exception as e:
                    logger.error(f"[MongoDB] Error decoding base64 image: {e}")
                    return None
            
            logger.error(f"[MongoDB] Unexpected image format: {type(profile_image)}")
            return None
                
        except PyMongoError as e:
            logger.error(f"[MongoDB] Error fetching profile image: {e}")
            return None
        except Exception as e:
            logger.error(f"[MongoDB] Error processing user_id: {e}")
            return None
    
    async def save_user_profile_image(
        self, 
        user_id: str, 
        image_data: bytes, 
        format: str = "jpeg"
    ) -> bool:
        """
        Save user profile image to MongoDB
        
        Args:
            user_id: The user's ID
            image_data: Binary image data
            format: Image format (jpeg, png, etc.)
            
        Returns:
            True if successful, False otherwise
        """
        try:
            from bson import ObjectId
            from datetime import datetime
            
            # Convert to base64 and create data URL
            base64_data = base64.b64encode(image_data).decode('utf-8')
            data_url = f"data:image/{format};base64,{base64_data}"
            
            # Update userProfiles collection using userId field
            result = await self.user_profiles_collection.update_one(
                {"userId": ObjectId(user_id)},
                {
                    "$set": {
                        "image": data_url,
                        "imageData": base64_data,
                        "imageMimeType": f"image/{format}",
                        "imageUpdatedAt": datetime.utcnow(),
                        "updatedAt": datetime.utcnow()
                    }
                }
            )
            
            if result.modified_count > 0:
                logger.info(f"[MongoDB] Saved profile image for user: {user_id}")
                return True
            else:
                logger.warning(f"[MongoDB] No changes made for user: {user_id}")
                return False
                
        except PyMongoError as e:
            logger.error(f"[MongoDB] Error saving profile image: {e}")
            return False
        except Exception as e:
            logger.error(f"[MongoDB] Error processing user_id: {e}")
            return False
    
    async def update_user_profile_image(
        self, 
        user_id: str, 
        image_data: bytes, 
        format: str = "jpeg"
    ) -> bool:
        """
        Update existing user profile image in MongoDB
        
        Args:
            user_id: The user's ID
            image_data: Binary image data
            format: Image format (jpeg, png, etc.)
            
        Returns:
            True if successful, False otherwise
        """
        # Same implementation as save (upsert handles both cases)
        return await self.save_user_profile_image(user_id, image_data, format)
    
    async def delete_user_profile_image(self, user_id: str) -> bool:
        """
        Delete user profile image from MongoDB
        
        Args:
            user_id: The user's ID
            
        Returns:
            True if successful, False otherwise
        """
        try:
            from bson import ObjectId
            from datetime import datetime
            
            # Update userProfiles collection using userId field
            result = await self.user_profiles_collection.update_one(
                {"userId": ObjectId(user_id)},
                {
                    "$unset": {
                        "image": "",
                        "imageData": "",
                        "imageMimeType": "",
                        "imageUpdatedAt": ""
                    },
                    "$set": {
                        "updatedAt": datetime.utcnow()
                    }
                }
            )
            
            if result.modified_count > 0:
                logger.info(f"[MongoDB] Deleted profile image for user: {user_id}")
                return True
            else:
                logger.warning(f"[MongoDB] No profile image to delete for user: {user_id}")
                return False
                
        except PyMongoError as e:
            logger.error(f"[MongoDB] Error deleting profile image: {e}")
            return False
        except Exception as e:
            logger.error(f"[MongoDB] Error processing user_id: {e}")
            return False
    
    async def close(self):
        """Close MongoDB connection"""
        self.client.close()
        logger.info("[MongoDB] Connection closed")


# Global instance
_mongodb_service: Optional[MongoDBService] = None


def get_mongodb_service() -> MongoDBService:
    """Get or create MongoDB service instance"""
    global _mongodb_service
    if _mongodb_service is None:
        _mongodb_service = MongoDBService()
    return _mongodb_service
