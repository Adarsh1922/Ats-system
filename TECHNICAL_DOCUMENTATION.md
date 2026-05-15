# Verity - AI-Powered Interview Platform

## Technical Documentation

---

## Table of Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Tech Stack](#tech-stack)
4. [Project Structure](#project-structure)
5. [Core Services](#core-services)
6. [Authentication System](#authentication-system)
7. [Interview System](#interview-system)
8. [AI Proctoring System](#ai-proctoring-system)
9. [Scoring Service](#scoring-service)
10. [Data Models](#data-models)
11. [API Reference](#api-reference)
12. [Environment Configuration](#environment-configuration)
13. [Running the Application](#running-the-application)

---

## Overview

**Verity** is an AI-powered Applicant Tracking System (ATS) that revolutionizes the interview process by:

- Analyzing candidate resumes, job descriptions, and GitHub projects
- Generating personalized interview questions using Google Gemini AI
- Conducting proctored online examinations with real-time monitoring
- Evaluating candidate responses using AI-powered scoring

The platform addresses limitations of traditional ATS software by using multi-agent AI systems for comprehensive candidate evaluation.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              CLIENT (Browser)                                │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐ │
│  │  Landing    │  │  Profile    │  │  Interview  │  │  Proctoring UI      │ │
│  │  Page       │  │  Management │  │  Session    │  │  (Webcam Preview)   │ │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                         NEXT.JS APPLICATION (Port 3000)                      │
│  ┌─────────────────────────────────────────────────────────────────────────┐│
│  │                           API Routes                                     ││
│  │  /api/auth/*     /api/profile/*    /api/interview/*    /api/storage/*   ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│  ┌─────────────────────────────────────────────────────────────────────────┐│
│  │                         Middleware                                       ││
│  │  Authentication Guard │ Route Protection │ Session Management            ││
│  └─────────────────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
              ┌───────────────────────┼───────────────────────┐
              ▼                       ▼                       ▼
┌─────────────────────┐  ┌─────────────────────┐  ┌─────────────────────┐
│  Interview Service  │  │  Scoring Service    │  │  Proctoring Service │
│  (Python/FastAPI)   │  │  (Python/FastAPI)   │  │  (Python/FastAPI)   │
│  Port: 8000         │  │  Port: 8001         │  │  Port: 8002         │
│                     │  │                     │  │                     │
│  - Question Gen     │  │  - Answer Scoring   │  │  - Face Detection   │
│  - Gemini AI        │  │  - Gemini AI        │  │  - Phone Detection  │
│  - Session Mgmt     │  │  - Feedback Gen     │  │  - WebSocket Stream │
└─────────────────────┘  └─────────────────────┘  └─────────────────────┘
              │                       │                       │
              └───────────────────────┼───────────────────────┘
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                              DATA LAYER                                      │
│  ┌─────────────────────┐  ┌─────────────────────┐  ┌─────────────────────┐  │
│  │    MongoDB Atlas    │  │   Supabase Storage  │  │    GitHub API       │  │
│  │                     │  │                     │  │                     │  │
│  │  - Users           │  │  - Profile Images   │  │  - Repositories     │  │
│  │  - Profiles        │  │  - Resumes          │  │  - File Contents    │  │
│  │  - Sessions        │  │  - Documents        │  │  - Code Analysis    │  │
│  │  - Submissions     │  │                     │  │                     │  │
│  │  - Scores          │  │                     │  │                     │  │
│  └─────────────────────┘  └─────────────────────┘  └─────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Tech Stack

### Frontend
| Technology | Version | Purpose |
|------------|---------|---------|
| Next.js | 14.2.23 | React framework with App Router |
| React | 18.x | UI library |
| TypeScript | 5.x | Type safety |
| Tailwind CSS | 3.4.1 | Styling |
| Motion | 12.0.6 | Animations |
| React Icons | 5.4.0 | Icon library |

### Backend
| Technology | Version | Purpose |
|------------|---------|---------|
| Next.js API Routes | 14.x | Serverless API endpoints |
| NextAuth.js | 4.24.11 | Authentication |
| FastAPI | Latest | Python microservices |
| Google Gemini AI | Latest | LLM for question generation & scoring |

### Database & Storage
| Technology | Purpose |
|------------|---------|
| MongoDB Atlas | Primary database |
| Supabase Storage | File storage (images, resumes) |

### Testing
| Technology | Purpose |
|------------|---------|
| Vitest | Unit testing |
| fast-check | Property-based testing |

---

## Project Structure

```
verity/
├── app/                          # Next.js App Router
│   ├── api/                      # API Routes
│   │   ├── auth/                 # NextAuth handlers
│   │   ├── profile/              # Profile CRUD
│   │   ├── interview/            # Interview submission
│   │   ├── experiences/          # Work experience CRUD
│   │   └── storage/              # File storage operations
│   ├── auth/                     # Auth pages
│   ├── interview/                # Interview pages
│   │   ├── page.tsx              # Interview setup
│   │   ├── session/              # Active interview
│   │   └── results/              # Results display
│   ├── profile/                  # User profile
│   ├── hooks/                    # Custom React hooks
│   └── services/                 # Service pages (ATS, prep guide)
│
├── components/                   # React components
│   ├── interview/                # Interview components
│   │   ├── session/              # Session UI components
│   │   ├── GithubFileSelector    # GitHub integration
│   │   └── Interviewcomp         # Setup components
│   ├── proctoring/               # Proctoring system
│   │   ├── ProctoringProvider    # Context provider
│   │   ├── ProctoringWarnings    # Warning display
│   │   └── WebcamPreview         # Camera preview
│   ├── profile/                  # Profile components
│   ├── landingpage/              # Landing page sections
│   └── ui/                       # Reusable UI components
│
├── lib/                          # Utility libraries
│   ├── auth.ts                   # NextAuth configuration
│   ├── authUtils.ts              # Auth helper functions
│   ├── mongodb.ts                # MongoDB connection
│   ├── githubApi.ts              # GitHub API client
│   ├── userProfile.ts            # Profile operations
│   ├── proctoring/               # Proctoring utilities
│   └── supabase/                 # Supabase integration
│
├── interview-service/            # Python microservice
│   ├── main.py                   # FastAPI app
│   ├── llm_service.py            # Gemini integration
│   ├── models.py                 # Pydantic models
│   └── database.py               # MongoDB operations
│
├── scoring-service/              # Python microservice
│   ├── main.py                   # FastAPI app
│   ├── scorer.py                 # AI scoring logic
│   ├── models.py                 # Pydantic models
│   └── database.py               # MongoDB operations
│
├── types/                        # TypeScript definitions
│   ├── interview.ts              # Interview types
│   ├── github.ts                 # GitHub types
│   └── next-auth.d.ts            # NextAuth extensions
│
└── public/                       # Static assets
```

---

## Core Services

### 1. Interview Service (Port 8000)

Generates personalized interview questions using Google Gemini AI.

**Endpoints:**
- `POST /generate-questions` - Generate interview questions
- `GET /session/{session_id}` - Retrieve session data
- `GET /health` - Health check

**Question Types:**
- MCQ (4 questions) - Multiple choice with 4 options
- Coding (3 questions) - Programming problems
- Text (3 questions) - Open-ended theory questions

**Flow:**
```
Resume + Job Description + GitHub Code
              ↓
        Gemini AI Processing
              ↓
    10 Personalized Questions
              ↓
      Session Storage (MongoDB)
```

### 2. Scoring Service (Port 8001)

Evaluates interview submissions using AI-powered analysis.

**Endpoints:**
- `POST /score-interview` - Score a submission
- `GET /score/{submission_id}` - Get score by submission
- `GET /scores/user/{user_id}` - Get all user scores

**Scoring Criteria:**
| Question Type | Criteria |
|---------------|----------|
| MCQ | Exact match (10 or 0 points) |
| Coding | Correctness (40%), Efficiency (20%), Quality (20%), Best Practices (20%) |
| Text | Completeness (30%), Accuracy (30%), Depth (20%), Clarity (20%) |

### 3. Proctoring Service (Port 8002)

Real-time monitoring during interviews via WebSocket.

**Features:**
- Face detection and verification
- Phone/device detection
- Multiple person detection
- Gaze tracking
- Head turn monitoring
- Absence detection

**Warning System:**
- 3 warnings = Interview termination
- Real-time WebSocket notifications
- Frame capture every 2 seconds

---

## Authentication System

### NextAuth.js Configuration

```typescript
// lib/auth.ts
export const authOptions: NextAuthOptions = {
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  adapter: MongoDBAdapter(clientPromise),
  session: { strategy: "jwt" },
  pages: {
    signIn: '/auth/signin',
    error: '/auth/error',
  },
};
```

### Protected Routes

Middleware protects these paths:
- `/profile/*`
- `/interview/*`
- `/leaderboard/*`
- `/services/*`
- `/jobs/*`

### Authentication Flow

```
User → Sign In → Google OAuth → JWT Token → Session Cookie → Protected Access
```

---

## Interview System

### Setup Phase

1. **Resume Upload** - PDF parsing extracts text content
2. **Job Description** - User pastes target job description
3. **GitHub Integration** - Select up to 5 code files from repositories

### Session Phase

```typescript
interface InterviewSession {
  sessionId: string;
  questions: Question[];      // 10 generated questions
  answers: Record<string, Answer>;
  questionStates: Record<string, QuestionState>;
  timeRemaining: number;      // 45 minutes default
}
```

### Question Navigation

- Visual status indicators (not-visited, visited, answered, flagged)
- Mark for review functionality
- Clear answer option
- Previous/Next navigation

### Submission

```typescript
interface InterviewSubmission {
  userId: ObjectId;
  candidateEmail: string;
  candidateName: string;
  timeSpent: number;
  questions: QuestionAnswer[];
  summary: {
    completionRate: number;
    totalPoints: number;
  };
  proctoringWarnings: number;
}
```

---

## AI Proctoring System

### Architecture

```
┌─────────────────┐     WebSocket      ┌─────────────────┐
│  Browser        │ ←───────────────→  │  Proctoring     │
│  - Webcam       │    Frame Data      │  Service        │
│  - Canvas       │    Warnings        │  Port: 8002     │
│  - Preview      │    Termination     │                 │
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
```

### Backend Components (proctoring-service/)

| File | Purpose |
|------|---------|
| `main.py` | FastAPI app with REST & WebSocket endpoints |
| `detector.py` | AI detection (face, phone, head, gaze) |
| `database.py` | MongoDB operations for sessions/warnings |
| `storage.py` | Supabase storage for violation frames |
| `models.py` | Pydantic data models |

### Frontend Components

**ProctoringProvider** - React context managing:
- WebSocket connection
- Webcam stream
- Frame capture (2-second intervals)
- Warning state

**ProctoringWarnings** - UI displaying:
- Warning count badge
- Recent warning toasts
- Termination overlay

**WebcamPreview** - Small preview showing:
- Live webcam feed
- Connection status
- Recording indicator

### Warning Types

| Type | Description | Severity |
|------|-------------|----------|
| `unknown_face` | Face doesn't match registered user | High |
| `phone_detected` | Mobile phone detected in frame | High |
| `multiple_persons` | More than one person detected | High |
| `absence` | User not detected in frame | High |
| `head_turn` | Head turned away (up/down/left/right) | Medium |
| `gaze_deviation` | Eyes looking away from screen | Medium |

### Warning Flow

1. Client sends frame via WebSocket (every 2 seconds)
2. Server analyzes frame using AI models:
   - Face recognition (compare with profile)
   - YOLOv8 (phone/person detection)
   - MediaPipe (head pose/gaze tracking)
3. If violation detected:
   - Frame uploaded to Supabase (evidence)
   - Warning saved to MongoDB
   - Warning count incremented
   - Client notified via WebSocket
4. If warning count >= 3:
   - Session terminated
   - Interview auto-submitted
   - Client redirected to results

---

## Scoring Service

### Batch Scoring

All questions scored in a single LLM call for consistency:

```python
def score_all_questions_batch(qa_pairs: Dict) -> Dict:
    """
    Input: {"Q1": {"question": "...", "answer": "...", "type": "mcq"}, ...}
    Output: {"Q1": {"score": 8.5, "feedback": "..."}, ...}
    """
```

### Score Calculation

```python
total_score = sum(question_scores)
max_score = num_questions * 10
percentage = (total_score / max_score) * 100
```

### Performance Levels

| Percentage | Level |
|------------|-------|
| 90%+ | Excellent |
| 75-89% | Good |
| 60-74% | Average |
| 40-59% | Below Average |
| <40% | Needs Improvement |

---

## Data Models

### User Profile

```typescript
interface UserProfile {
  userId: ObjectId;
  email: string;
  name?: string;
  image?: string;
  phone?: string;
  education?: Education[];
  skills?: string[];
  experience?: Experience[];
  projects?: Project[];
  resumeUrl?: string;
  preferences?: JobPreferences;
  languages?: Language[];
}
```

### Interview Question

```typescript
interface Question {
  id: string;
  questionNumber: number;
  question: string;
  type: 'multiple-choice' | 'coding' | 'text';
  options?: string[];
  correctAnswer?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  points: number;
}
```

### GitHub File Selection

```typescript
interface SelectedFile {
  id: string;
  repository: string;
  path: string;
  name: string;
  extension: string;
  content: string;      // First 250 lines
  lineCount: number;
}
```

---

## API Reference

### Authentication

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/auth/[...nextauth]` | GET/POST | NextAuth handler |
| `/api/auth/session` | GET | Get current session |

### Profile

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/profile` | GET | Fetch user profile |
| `/api/profile` | PUT | Update user profile |
| `/api/profile/upload` | POST | Upload profile image |

### Interview

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/interview/submit` | POST | Submit interview |
| `/api/interview/submit` | GET | Get user submissions |

### Storage

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/storage` | DELETE | Delete file |
| `/api/storage` | GET | Get file info |

### External Services

| Service | Endpoint | Description |
|---------|----------|-------------|
| Interview | `POST /generate-questions` | Generate questions |
| Scoring | `POST /score-interview` | Score submission |
| Proctoring | `WS /ws/proctor/{session_id}` | Real-time monitoring |

---

## Environment Configuration

### Required Variables

```env
# MongoDB
MONGODB_URI=mongodb+srv://...

# NextAuth
NEXTAUTH_SECRET=your-secret-key
NEXTAUTH_URL=http://localhost:3000

# Google OAuth
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://...
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-key

# Proctoring (optional)
NEXT_PUBLIC_PROCTORING_API_URL=http://localhost:8002
NEXT_PUBLIC_PROCTORING_WS_URL=ws://localhost:8002
```

### Python Services

```env
# interview-service/.env & scoring-service/.env
GEMINI_API_KEY=your-gemini-api-key
MONGODB_URI=mongodb+srv://...
DATABASE_NAME=interview_platform
```

---

## Running the Application

### Prerequisites

- Node.js 18+
- Python 3.9+
- MongoDB Atlas account
- Google Cloud Console project (OAuth)
- Supabase project
- Google AI Studio API key

### Installation

```bash
# Frontend
npm install

# Interview Service
cd interview-service
pip install -r requirements.txt

# Scoring Service
cd scoring-service
pip install -r requirements.txt
```

### Development

```bash
# Terminal 1: Next.js
npm run dev

# Terminal 2: Interview Service
cd interview-service
python main.py

# Terminal 3: Scoring Service
cd scoring-service
python main.py
```

### Production Build

```bash
npm run build
npm start
```

---

## Security Features

1. **Authentication Required** - All API routes verify session
2. **User Data Isolation** - Users can only access their own data
3. **Environment Variables** - Sensitive data in `.env` files
4. **Session Management** - Secure JWT-based sessions
5. **File Validation** - Type and size checks on uploads
6. **Path Verification** - Users can only delete their own files

---

## Future Enhancements

- [ ] AI-powered resume parsing
- [ ] Interview scheduling system
- [ ] Job matching algorithm
- [ ] Mock interview practice mode
- [ ] Performance analytics dashboard
- [ ] Skill gap analysis
- [ ] Cloud file storage migration (AWS S3)
- [ ] Real-time collaboration features
- [ ] Mobile application (React Native)
- [ ] Progressive Web App (PWA)

---

*Last Updated: December 2024*
