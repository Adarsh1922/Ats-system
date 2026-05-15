# AI Proctoring Service

Real-time AI-powered proctoring system for online interviews.

## Features

- **Face Recognition**: Verifies user identity against profile image
- **Phone Detection**: Detects mobile phones using YOLOv8
- **Head Pose Tracking**: Monitors head direction (up, down, left, right)
- **Gaze Tracking**: Tracks eye gaze direction
- **Multiple Person Detection**: Alerts when multiple people are detected
- **Absence Detection**: Detects when user leaves the frame
- **Real-time WebSocket**: Instant warning notifications
- **Evidence Storage**: Saves violation frames to Supabase

## Warning Types

| Warning | Description | Severity |
|---------|-------------|----------|
| `unknown_face` | Face doesn't match registered user | High |
| `phone_detected` | Mobile phone detected in frame | High |
| `multiple_persons` | More than one person detected | High |
| `absence` | User not detected in frame | High |
| `head_turn` | Head turned away from screen | Medium |
| `gaze_deviation` | Eyes looking away from screen | Medium |

## Installation

```bash
# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate

# Activate (Linux/Mac)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

## Configuration

Create `.env` file:

```env
# MongoDB
MONGODB_URI=mongodb+srv://...
DATABASE_NAME=ats-dev

# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your-service-role-key
SUPABASE_BUCKET=proctoring-frames

# Proctoring
MAX_WARNINGS=3
```

## Running

```bash
python main.py
```

Or with uvicorn:

```bash
uvicorn main:app --host 0.0.0.0 --port 8002 --reload
```

## API Endpoints

### REST API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Service info |
| GET | `/health` | Health check |
| POST | `/session/start` | Start proctoring session |
| POST | `/session/{id}/end` | End session |
| GET | `/session/{id}` | Get session info |

### WebSocket

Connect to: `ws://localhost:8002/ws/proctor/{session_id}`

**Client → Server Messages:**

```json
// Send frame for analysis
{
  "type": "frame",
  "data": "base64_encoded_image",
  "timestamp": 1234567890
}

// Ping to keep alive
{
  "type": "ping"
}
```

**Server → Client Messages:**

```json
// Warning notification
{
  "type": "warning",
  "warning": {
    "id": "uuid",
    "type": "phone_detected",
    "message": "Mobile phone detected",
    "timestamp": "2024-01-01T00:00:00Z",
    "frame_url": "https://..."
  },
  "warningCount": 1
}

// Session terminated
{
  "type": "termination",
  "reason": "Maximum warnings (3) exceeded",
  "finalWarningCount": 3
}

// Frame acknowledged
{
  "type": "ack"
}

// Pong response
{
  "type": "pong"
}
```

## Architecture

```
┌─────────────────┐     WebSocket      ┌─────────────────┐
│  Browser        │ ←───────────────→  │  Proctoring     │
│  - Webcam       │    Frame Data      │  Service        │
│  - Canvas       │    Warnings        │  Port: 8002     │
└─────────────────┘                    └─────────────────┘
                                              │
                    ┌─────────────────────────┼─────────────────────────┐
                    ▼                         ▼                         ▼
           ┌─────────────────┐      ┌─────────────────┐      ┌─────────────────┐
           │  Face Recog     │      │  YOLOv8         │      │  MediaPipe      │
           │  (face_recog)   │      │  (ultralytics)  │      │  (Face Mesh)    │
           │                 │      │                 │      │                 │
           │  - Identity     │      │  - Phone Det    │      │  - Head Pose    │
           │  - Face Count   │      │  - Person Det   │      │  - Gaze Track   │
           └─────────────────┘      └─────────────────┘      └─────────────────┘
                    │                         │                         │
                    └─────────────────────────┼─────────────────────────┘
                                              ▼
                    ┌─────────────────────────────────────────────────────┐
                    │                    Storage                          │
                    │  ┌─────────────────┐      ┌─────────────────┐       │
                    │  │  MongoDB        │      │  Supabase       │       │
                    │  │  - Sessions     │      │  - Frames       │       │
                    │  │  - Warnings     │      │  - Evidence     │       │
                    │  └─────────────────┘      └─────────────────┘       │
                    └─────────────────────────────────────────────────────┘
```

## Warning Flow

1. Client sends frame via WebSocket
2. Server analyzes frame using AI models
3. If violation detected:
   - Frame uploaded to Supabase
   - Warning saved to MongoDB
   - Warning count incremented
   - Client notified via WebSocket
4. If warning count >= 3:
   - Session terminated
   - Client notified with termination message
   - WebSocket closed

## Dependencies

- **FastAPI**: Web framework
- **OpenCV**: Image processing
- **face_recognition**: Face detection and recognition
- **ultralytics**: YOLOv8 for object detection
- **mediapipe**: Face mesh for head/gaze tracking
- **pymongo**: MongoDB driver
- **supabase**: Supabase client
