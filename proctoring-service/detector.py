"""
AI Detection module for proctoring
Handles face recognition, phone detection, head pose, and gaze tracking
"""
import cv2
import numpy as np
import face_recognition
import mediapipe as mp
from ultralytics import YOLO
from typing import Optional, List, Tuple, Dict
import base64
from io import BytesIO
from PIL import Image
import os

# MediaPipe Face Mesh Setup
mp_face_mesh = mp.solutions.face_mesh

# Key landmark indices for gaze detection
LEFT_EYE_INDICES = [33, 133, 159, 145, 468]
RIGHT_EYE_INDICES = [362, 263, 386, 374, 473]
NOSE_TIP = 1
LEFT_EYE = 33
RIGHT_EYE = 263
CHIN = 152
LEFT_MOUTH = 61
RIGHT_MOUTH = 291

# Initialize YOLO model (lazy loading)
_yolo_model = None
_face_mesh = None


def get_yolo_model():
    """Lazy load YOLO model"""
    global _yolo_model
    if _yolo_model is None:
        print("[Detector] Loading YOLOv8 model...")
        _yolo_model = YOLO("yolov8n.pt")
    return _yolo_model


def get_face_mesh():
    """Lazy load Face Mesh"""
    global _face_mesh
    if _face_mesh is None:
        print("[Detector] Initializing MediaPipe Face Mesh...")
        _face_mesh = mp_face_mesh.FaceMesh(
            max_num_faces=1,
            refine_landmarks=True,
            min_detection_confidence=0.6,
            min_tracking_confidence=0.6
        )
    return _face_mesh


def decode_base64_image(base64_data: str) -> np.ndarray:
    """Decode base64 image to numpy array"""
    try:
        print(f"[Detector] Decoding base64 data, length: {len(base64_data)}")
        
        # Remove data URL prefix if present
        if "," in base64_data:
            base64_data = base64_data.split(",")[1]
        
        image_bytes = base64.b64decode(base64_data)
        print(f"[Detector] Decoded {len(image_bytes)} bytes")
        
        image = Image.open(BytesIO(image_bytes))
        print(f"[Detector] PIL Image mode: {image.mode}, size: {image.size}")
        
        # Convert to RGB if needed
        if image.mode != 'RGB':
            image = image.convert('RGB')
            print(f"[Detector] Converted to RGB")
        
        # Convert to numpy array
        frame = np.array(image, dtype=np.uint8)
        print(f"[Detector] Numpy array shape: {frame.shape}, dtype: {frame.dtype}")
        
        # Convert RGB to BGR for OpenCV
        frame = cv2.cvtColor(frame, cv2.COLOR_RGB2BGR)
        print(f"[Detector] Converted to BGR, shape: {frame.shape}")
        
        # Ensure contiguous array
        frame = np.ascontiguousarray(frame)
        print(f"[Detector] Made contiguous, final shape: {frame.shape}, dtype: {frame.dtype}")
        
        return frame
    except Exception as e:
        print(f"[Detector] Error decoding image: {e}")
        import traceback
        traceback.print_exc()
        raise


def encode_face_from_url(image_url: str) -> Optional[List[float]]:
    """Download image from URL and extract face encoding"""
    import tempfile
    import httpx
    
    temp_path = None
    try:
        # Download image
        response = httpx.get(image_url, timeout=10.0, follow_redirects=True)
        if response.status_code != 200:
            print(f"[Detector] Failed to download profile image: {response.status_code}")
            return None
        
        # Save to temporary file (face_recognition.load_image_file works better on Windows)
        with tempfile.NamedTemporaryFile(delete=False, suffix='.jpg') as tmp_file:
            tmp_file.write(response.content)
            temp_path = tmp_file.name
        
        print(f"[Detector] Saved profile image to temp file")
        
        # Load image using face_recognition's built-in loader (handles dlib format correctly)
        rgb_image = face_recognition.load_image_file(temp_path)
        
        print(f"[Detector] Loaded image: shape={rgb_image.shape}, dtype={rgb_image.dtype}")
        
        # Get face encoding
        encodings = face_recognition.face_encodings(rgb_image)
        
        if len(encodings) > 0:
            print(f"[Detector] Successfully extracted face encoding")
            return encodings[0].tolist()
        else:
            print("[Detector] No face found in profile image")
            return None
            
    except Exception as e:
        print(f"[Detector] Error encoding face from URL: {e}")
        import traceback
        traceback.print_exc()
        return None
    finally:
        # Clean up temp file
        if temp_path:
            try:
                os.remove(temp_path)
            except:
                pass


def encode_face_from_base64(base64_data: str) -> Optional[List[float]]:
    """Extract face encoding from base64 image"""
    try:
        frame = decode_base64_image(base64_data)
        rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        
        encodings = face_recognition.face_encodings(rgb_frame)
        
        if len(encodings) > 0:
            return encodings[0].tolist()
        return None
    except Exception as e:
        print(f"[Detector] Error encoding face from base64: {e}")
        return None


def encode_face_from_image(image: np.ndarray) -> Optional[List[float]]:
    """
    Extract face encoding from numpy array image (BGR format from OpenCV)
    
    Args:
        image: BGR image as numpy array
        
    Returns:
        Face encoding as list of floats, or None if no face found
    """
    try:
        if image is None or image.size == 0:
            print("[Detector] Invalid image provided")
            return None
        
        # Convert BGR to RGB for face_recognition
        rgb_image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        rgb_image = np.ascontiguousarray(rgb_image, dtype=np.uint8)
        
        print(f"[Detector] Encoding face from image: shape={rgb_image.shape}, dtype={rgb_image.dtype}")
        
        # Get face encodings
        encodings = face_recognition.face_encodings(rgb_image)
        
        if len(encodings) > 0:
            print(f"[Detector] Successfully extracted face encoding from image")
            return encodings[0].tolist()
        else:
            print("[Detector] No face found in provided image")
            return None
            
    except Exception as e:
        print(f"[Detector] Error encoding face from image: {e}")
        import traceback
        traceback.print_exc()
        return None


def get_head_direction(landmarks, iw: int, ih: int) -> str:
    """Determine head direction from face landmarks"""
    def denorm(lm):
        return np.array([lm.x * iw, lm.y * ih, lm.z * iw])
    
    nose = denorm(landmarks[NOSE_TIP])
    left_eye = denorm(landmarks[LEFT_EYE])
    right_eye = denorm(landmarks[RIGHT_EYE])
    chin = denorm(landmarks[CHIN])
    left_mouth = denorm(landmarks[LEFT_MOUTH])
    right_mouth = denorm(landmarks[RIGHT_MOUTH])
    
    eye_center = (left_eye + right_eye) / 2
    mouth_center = (left_mouth + right_mouth) / 2
    face_center = (eye_center + mouth_center) / 2
    
    dx = nose[0] - face_center[0]
    dy = nose[1] - face_center[1]
    
    direction = "straight"
    if dx > 25:
        direction = "right"
    elif dx < -25:
        direction = "left"
    elif dy > 25:
        direction = "down"
    elif dy < -25:
        direction = "up"
    
    return direction


def get_gaze_direction(landmarks, iw: int, ih: int) -> str:
    """Determine gaze direction from eye landmarks"""
    def denorm(lm):
        return np.array([lm.x * iw, lm.y * ih])
    
    left_eye_pts = [denorm(landmarks[i]) for i in LEFT_EYE_INDICES]
    right_eye_pts = [denorm(landmarks[i]) for i in RIGHT_EYE_INDICES]
    
    def eye_gaze(eye_pts):
        left_corner, right_corner, top, bottom, iris = eye_pts
        x_min, x_max = left_corner[0], right_corner[0]
        y_min, y_max = top[1], bottom[1]
        
        if x_max - x_min == 0 or y_max - y_min == 0:
            return "center"
        
        gaze_x_ratio = (iris[0] - x_min) / (x_max - x_min)
        gaze_y_ratio = (iris[1] - y_min) / (y_max - y_min)
        
        direction = "center"
        if gaze_x_ratio < 0.35:
            direction = "left"
        elif gaze_x_ratio > 0.65:
            direction = "right"
        elif gaze_y_ratio < 0.35:
            direction = "up"
        elif gaze_y_ratio > 0.65:
            direction = "down"
        
        return direction
    
    left_gaze = eye_gaze(left_eye_pts)
    right_gaze = eye_gaze(right_eye_pts)
    
    if left_gaze == right_gaze:
        return left_gaze
    else:
        return "mixed"


def compute_iou(box1: List[int], box2: List[int]) -> float:
    """Calculate Intersection over Union of two boxes"""
    x1 = max(box1[0], box2[0])
    y1 = max(box1[1], box2[1])
    x2 = min(box1[2], box2[2])
    y2 = min(box1[3], box2[3])
    
    intersection = max(0, x2 - x1) * max(0, y2 - y1)
    area1 = (box1[2] - box1[0]) * (box1[3] - box1[1])
    area2 = (box2[2] - box2[0]) * (box2[3] - box2[1])
    union = area1 + area2 - intersection
    
    return intersection / union if union > 0 else 0


def analyze_frame(
    frame_data: str,
    profile_encoding: Optional[List[float]] = None
) -> Dict:
    """
    Analyze a frame for proctoring violations
    
    Returns dict with:
        - has_face: bool
        - face_match: bool (if profile_encoding provided)
        - face_count: int
        - phone_detected: bool
        - head_direction: str
        - gaze_direction: str
        - warnings: list of warning dicts
    """
    result = {
        "has_face": False,
        "face_match": True,  # Default to True if no profile to compare
        "face_count": 0,
        "phone_detected": False,
        "head_direction": "straight",
        "gaze_direction": "center",
        "warnings": []
    }
    
    try:
        # Decode frame
        frame = decode_base64_image(frame_data)
        
        # Ensure frame is valid
        if frame is None or frame.size == 0:
            raise ValueError("Invalid frame data")
        
        print(f"[Detector] Frame shape: {frame.shape}, dtype: {frame.dtype}")
        
        # Convert to RGB for face_recognition
        rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        
        print(f"[Detector] RGB frame shape: {rgb_frame.shape}, dtype: {rgb_frame.dtype}, contiguous: {rgb_frame.flags['C_CONTIGUOUS']}")
        
        # Ensure contiguous array and correct dtype
        rgb_frame = np.ascontiguousarray(rgb_frame, dtype=np.uint8)
        
        print(f"[Detector] After contiguous - dtype: {rgb_frame.dtype}, contiguous: {rgb_frame.flags['C_CONTIGUOUS']}")
        
        ih, iw = frame.shape[:2]
        
        # --- Face Recognition ---
        # Try face_recognition, but fall back to YOLO if it fails (Windows dlib issue)
        face_locations = []
        face_encodings = []
        
        try:
            face_locations = face_recognition.face_locations(rgb_frame)
            face_encodings = face_recognition.face_encodings(rgb_frame, face_locations)
            print(f"[Detector] face_recognition found {len(face_locations)} faces")
        except Exception as face_error:
            print(f"[Detector] face_recognition failed (Windows dlib issue): {face_error}")
            print(f"[Detector] Will use YOLO for face detection instead")
        
        result["face_count"] = len(face_locations)
        result["has_face"] = len(face_locations) > 0
        
        # Check face match if profile encoding provided
        if profile_encoding and len(face_encodings) > 0:
            profile_enc = np.array(profile_encoding)
            matches = face_recognition.compare_faces(
                [profile_enc], 
                face_encodings[0], 
                tolerance=0.5
            )
            result["face_match"] = matches[0] if matches else False
            
            if not result["face_match"]:
                result["warnings"].append({
                    "type": "unknown_face",
                    "message": "Unknown person detected - not matching registered user"
                })
        
        # Check for multiple persons
        if len(face_locations) > 1:
            result["warnings"].append({
                "type": "multiple_persons",
                "message": f"Multiple people detected ({len(face_locations)} faces)"
            })
        
        # --- Head Pose & Gaze Detection ---
        face_mesh = get_face_mesh()
        mesh_results = face_mesh.process(rgb_frame)
        
        if mesh_results.multi_face_landmarks:
            for face_landmarks in mesh_results.multi_face_landmarks:
                head_dir = get_head_direction(face_landmarks.landmark, iw, ih)
                gaze_dir = get_gaze_direction(face_landmarks.landmark, iw, ih)
                
                result["head_direction"] = head_dir
                result["gaze_direction"] = gaze_dir
                
                # Check for head turn
                if head_dir != "straight":
                    result["warnings"].append({
                        "type": "head_turn",
                        "message": f"Head turned {head_dir}"
                    })
                
                # Check for gaze deviation
                if gaze_dir != "center":
                    result["warnings"].append({
                        "type": "gaze_deviation",
                        "message": f"Looking {gaze_dir}"
                    })
        
        # --- YOLO Object Detection ---
        model = get_yolo_model()
        yolo_results = model(frame, verbose=False)
        detections = yolo_results[0].boxes.data.cpu().numpy()
        
        person_boxes = []
        
        for det in detections:
            x1, y1, x2, y2, conf, cls_id = det
            cls_id = int(cls_id)
            label = model.names[cls_id]
            
            # Phone detection
            if label.lower() == "cell phone" and conf > 0.5:
                result["phone_detected"] = True
                result["warnings"].append({
                    "type": "phone_detected",
                    "message": "Mobile phone detected"
                })
            
            # Person detection for multiple person check
            if label.lower() == "person" and conf > 0.5:
                person_boxes.append([int(x1), int(y1), int(x2), int(y2)])
        
        # Filter overlapping person detections
        filtered_persons = []
        for box in person_boxes:
            is_duplicate = False
            for existing_box in filtered_persons:
                if compute_iou(box, existing_box) > 0.5:
                    is_duplicate = True
                    break
            if not is_duplicate:
                filtered_persons.append(box)
        
        # Update face count with YOLO person count if higher (or if face_recognition failed)
        if len(filtered_persons) > result["face_count"]:
            result["face_count"] = len(filtered_persons)
            result["has_face"] = len(filtered_persons) > 0
            print(f"[Detector] Using YOLO person count: {len(filtered_persons)}")
            
            if len(filtered_persons) > 1:
                result["warnings"].append({
                    "type": "multiple_persons",
                    "message": f"Multiple people detected ({len(filtered_persons)} persons)"
                })
        
        # Check for absence
        if not result["has_face"] and len(filtered_persons) == 0:
            result["warnings"].append({
                "type": "absence",
                "message": "User not detected in frame"
            })
        
        print(f"[Detector] Final result - has_face: {result['has_face']}, face_count: {result['face_count']}")
        
    except Exception as e:
        print(f"[Detector] Error analyzing frame: {e}")
        result["warnings"].append({
            "type": "error",
            "message": f"Frame analysis error: {str(e)}"
        })
    
    return result
