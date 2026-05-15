# Proctoring Service Status

## ✅ Working Features

1. **Real-time Frame Analysis**
   - Face detection (detects if face is present)
   - Multiple person detection
   - Phone detection (YOLOv8)
   - Head pose tracking (up/down/left/right)
   - Gaze tracking (where eyes are looking)
   - Absence detection (user not in frame)

2. **Warning System**
   - 3-strike warning system
   - Real-time warnings via WebSocket
   - Automatic interview termination after 3 warnings
   - Frame evidence stored in Supabase

3. **Service Resilience**
   - Works even if MongoDB connection fails (uses in-memory cache)
   - Graceful error handling
   - CORS configured for Next.js frontend

## ⚠️ Known Issues

### Face Matching Disabled (Windows dlib Issue)

**Problem**: The `face_recognition` library (which uses dlib) has compatibility issues on Windows. Even with correct image format (RGB, uint8, contiguous), it throws:
```
RuntimeError: Unsupported image type, must be 8bit gray or RGB image
```

**Current Solution**: Face matching against profile image is **disabled**. The service will:
- ✅ Detect if a face is present
- ✅ Detect multiple people
- ❌ NOT verify if the face matches the registered user's profile

**Impact**: 
- The `unknown_face` warning will never trigger
- All other proctoring features work normally

**To Enable Face Matching** (if you fix dlib):
1. Open `proctoring-service/main.py`
2. Find the `start_session` function
3. Uncomment the face encoding extraction code (lines ~120-125)

### Alternative Solutions

1. **Use Linux/Mac**: dlib works properly on Linux/Mac
2. **Use Docker**: Run the proctoring service in a Linux Docker container
3. **Use Alternative Library**: Replace `face_recognition` with a different face recognition library (e.g., DeepFace, InsightFace)

## 🚀 How to Run

```bash
cd proctoring-service

# Activate virtual environment
venv\Scripts\activate  # Windows
# or
source venv/bin/activate  # Linux/Mac

# Start service
python main.py
```

Service runs on: `http://localhost:8002`

## 📊 Current Warnings

The service currently detects and warns for:

1. **absence** - User not detected in frame for 3+ consecutive frames
2. **multiple_persons** - More than one person detected
3. **phone_detected** - Mobile phone detected in frame
4. **head_turn** - Head turned away (up/down/left/right)
5. **gaze_deviation** - Eyes looking away from screen
6. ~~**unknown_face**~~ - DISABLED (face matching not working on Windows)

## 🔧 Configuration

Edit `.env` file:
```env
MAX_WARNINGS=3  # Number of warnings before termination
FRAME_INTERVAL_MS=2000  # Frame capture interval (2 seconds)
```

## 📝 Notes

- Supabase buckets are configured and public
- MongoDB connection is optional (service works without it)
- All critical data is cached in memory
- WebSocket connection handles real-time communication
