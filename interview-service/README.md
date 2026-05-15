# Interview Question Generation Microservice

FastAPI-based microservice for generating structured interview questions using Google Gemini AI.

## Features

- ✅ Generates 10 structured interview questions (4 MCQ, 3 Coding, 3 Text)
- ✅ Uses Google Gemini API for intelligent question generation
- ✅ Stores sessions in MongoDB
- ✅ Consistent JSON output format
- ✅ Fallback questions if LLM fails
- ✅ CORS enabled for frontend integration

## Setup

### 1. Create Virtual Environment

```bash
cd interview-service
python -m venv venv

# Windows
venv\Scripts\activate

# Mac/Linux
source venv/bin/activate
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Configure Environment

Edit `.env` file with your credentials:
```
GEMINI_API_KEY=your_gemini_api_key
MONGODB_URI=mongodb://localhost:27017/
DATABASE_NAME=interview_platform
```

### 4. Run the Service

```bash
python main.py
```

Or with uvicorn:
```bash
uvicorn main:app --reload --port 8000
```

The service will be available at: `http://localhost:8000`

## API Endpoints

### 1. Generate Questions
**POST** `/generate-questions`

Request body:
```json
{
  "resume": "candidate resume text...",
  "jobDescription": "job description text...",
  "githubFiles": [
    {
      "repository": "repo-name",
      "filePath": "src/main.py",
      "extension": "py",
      "lines": ["import os", "def main():", "    pass"]
    }
  ]
}
```

Response:
```json
{
  "sessionId": "uuid-here",
  "questions": [
    {
      "id": 1,
      "type": "mcq",
      "question": "What is...",
      "options": [
        {"option": "A", "text": "Answer A"},
        {"option": "B", "text": "Answer B"},
        {"option": "C", "text": "Answer C"},
        {"option": "D", "text": "Answer D"}
      ],
      "correctAnswer": "B"
    },
    {
      "id": 2,
      "type": "coding",
      "question": "Write a function to...",
      "language": "python"
    },
    {
      "id": 3,
      "type": "text",
      "question": "Explain..."
    }
  ],
  "message": "Questions generated successfully"
}
```

### 2. Get Session
**GET** `/session/{session_id}`

Returns the stored interview session data.

### 3. Health Check
**GET** `/health`

Returns service health status.

## Question Types

### MCQ (Multiple Choice)
- Has 4 options (A, B, C, D)
- Includes correct answer
- Theory/concept based

### Coding
- Practical coding problem
- Specifies programming language
- Frontend shows code editor

### Text
- Open-ended theoretical question
- Frontend shows text area or voice input

## MongoDB Schema

### interview_sessions Collection
```json
{
  "sessionId": "uuid",
  "questions": [...],
  "resume": "text",
  "jobDescription": "text",
  "githubFiles": [...],
  "createdAt": "ISO datetime"
}
```

## Integration with Frontend

Update your Next.js app to call this service:

```typescript
const response = await fetch('http://localhost:8000/generate-questions', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    resume: resumeText,
    jobDescription: jobDescription,
    githubFiles: githubCode.files
  })
});

const data = await response.json();
// data.questions will have structured format
// data.sessionId for tracking
```

## Error Handling

- If Gemini API fails, returns fallback questions
- All errors return proper HTTP status codes
- Validation errors return 422 with details
- Server errors return 500 with message

## Development

Run with auto-reload:
```bash
uvicorn main:app --reload --port 8000
```

View API docs:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`
