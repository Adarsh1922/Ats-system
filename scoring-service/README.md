# Interview Scoring Microservice

AI-powered interview scoring service using Google Gemini for intelligent answer evaluation.

## Features

✅ **Intelligent Scoring** - Uses Gemini AI to evaluate answers
✅ **Multiple Question Types** - MCQ, Coding, Theory/Text
✅ **Detailed Feedback** - Provides specific feedback for each answer
✅ **Score Breakdown** - Shows strengths and areas for improvement
✅ **MongoDB Storage** - Stores all scoring results
✅ **RESTful API** - Easy integration with frontend

## Scoring Criteria

### MCQ Questions (10 points)
- **Correct Answer**: 10 points
- **Incorrect Answer**: 0 points
- Simple binary scoring

### Coding Questions (0-10 points)
Evaluated on:
- **Correctness (40%)**: Does it solve the problem?
- **Efficiency (20%)**: Good time/space complexity?
- **Code Quality (20%)**: Clean, readable code?
- **Best Practices (20%)**: Follows conventions?

**Scale:**
- 9-10: Excellent solution
- 7-8: Good solution with minor issues
- 5-6: Works but has problems
- 3-4: Partially correct
- 1-2: Major errors
- 0: No answer

### Text/Theory Questions (0-10 points)
Evaluated on:
- **Completeness (30%)**: Covers all aspects?
- **Accuracy (30%)**: Correct information?
- **Depth (20%)**: Shows deep understanding?
- **Clarity (20%)**: Well-explained?

**Scale:**
- 9-10: Comprehensive, insightful
- 7-8: Solid understanding
- 5-6: Basic understanding
- 3-4: Incomplete or partially wrong
- 1-2: Significant gaps
- 0: No answer

## Total Score

- **Total**: Sum of all question scores (0-100)
- **Percentage**: (Total Score / Max Score) × 100
- **Grade**: Based on percentage
  - 90-100%: Excellent
  - 75-89%: Good
  - 60-74%: Average
  - 40-59%: Below Average
  - 0-39%: Needs Improvement

## Setup

### 1. Create Virtual Environment
```bash
cd scoring-service
python -m venv venv
```

### 2. Activate Virtual Environment

**Windows:**
```bash
venv\Scripts\activate
```

**Mac/Linux:**
```bash
source venv/bin/activate
```

### 3. Install Dependencies
```bash
pip install -r requirements.txt
```

### 4. Configure Environment

Edit `.env` file:
```
GEMINI_API_KEY=your_gemini_api_key
MONGODB_URI=mongodb://localhost:27017/
DATABASE_NAME=ats-dev
```

### 5. Start Service

**Windows:**
```bash
start.bat
```

**Mac/Linux:**
```bash
chmod +x start.sh
./start.sh
```

Or directly:
```bash
python main.py
```

Service runs on: **http://localhost:8001**

## API Endpoints

### 1. Score Interview
**POST** `/score-interview`

Request:
```json
{
  "submissionId": "mongodb_id_here",
  "userId": "user_id_here"
}
```

Response:
```json
{
  "success": true,
  "scoreId": "score_mongodb_id",
  "result": {
    "submissionId": "...",
    "userId": "...",
    "candidateEmail": "user@email.com",
    "candidateName": "John Doe",
    "totalScore": 75.5,
    "maxScore": 100.0,
    "percentage": 75.5,
    "questionScores": [
      {
        "questionId": "q1",
        "questionNumber": 1,
        "questionType": "mcq",
        "question": "What is...",
        "userAnswer": "A",
        "correctAnswer": "A",
        "score": 10.0,
        "maxScore": 10.0,
        "feedback": "✓ Correct! The correct answer is A."
      },
      {
        "questionId": "q2",
        "questionNumber": 2,
        "questionType": "coding",
        "question": "Write a function...",
        "userAnswer": "def solution()...",
        "score": 7.5,
        "maxScore": 10.0,
        "feedback": "Good solution with correct logic..."
      }
    ],
    "overallFeedback": "Good: Good performance overall...",
    "scoredAt": "2024-01-01T12:00:00"
  },
  "message": "Interview scored successfully"
}
```

### 2. Get Score
**GET** `/score/{submission_id}`

Returns the score for a specific submission.

### 3. Get User Scores
**GET** `/scores/user/{user_id}`

Returns all scores for a specific user.

### 4. Health Check
**GET** `/health`

Returns service health status.

## Database Schema

### interview_scores Collection
```json
{
  "_id": ObjectId("..."),
  "submissionId": "submission_mongodb_id",
  "userId": "user_id",
  "candidateEmail": "user@email.com",
  "candidateName": "John Doe",
  "totalScore": 75.5,
  "maxScore": 100.0,
  "percentage": 75.5,
  "questionScores": [...],
  "overallFeedback": "Good: Good performance...",
  "scoredAt": ISODate("...")
}
```

## Integration with Frontend

Update your interview submission to trigger scoring:

```typescript
// After submitting interview
const response = await fetch('/api/interview/submit', {
  method: 'POST',
  body: JSON.stringify(submissionData)
});

const result = await response.json();

// Trigger scoring
const scoreResponse = await fetch('http://localhost:8001/score-interview', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    submissionId: result.submissionId,
    userId: user._id
  })
});

const scoreResult = await scoreResponse.json();
console.log('Score:', scoreResult.result.totalScore);
```

## How It Works

1. **User submits interview** → Saved to `interview_submissions`
2. **Frontend calls scoring service** → POST `/score-interview`
3. **Service fetches submission** → From MongoDB
4. **AI scores each answer** → Using Gemini
5. **Results saved** → To `interview_scores` collection
6. **Response returned** → With detailed scores and feedback

## Scoring Flow

```
Submit Interview
    ↓
interview_submissions (MongoDB)
    ↓
POST /score-interview
    ↓
Fetch Submission
    ↓
For each question:
  - MCQ: Check correct answer
  - Coding: AI evaluates code
  - Text: AI evaluates answer
    ↓
Calculate total score
    ↓
Generate overall feedback
    ↓
Save to interview_scores
    ↓
Return results
```

## Error Handling

- **Submission not found**: Returns 404
- **Already scored**: Returns cached score
- **MongoDB down**: Scores but doesn't save
- **Gemini API error**: Uses fallback scoring
- **Invalid data**: Returns 400 with details

## Testing

### Manual Test
```bash
curl -X POST http://localhost:8001/score-interview \
  -H "Content-Type: application/json" \
  -d '{
    "submissionId": "your_submission_id",
    "userId": "your_user_id"
  }'
```

### View API Docs
http://localhost:8001/docs

## Performance

- **MCQ**: Instant (< 100ms)
- **Coding**: 2-5 seconds per question
- **Text**: 2-5 seconds per question
- **Total**: ~30-60 seconds for 10 questions

## Production Considerations

1. **Caching**: Cache scores to avoid re-scoring
2. **Async**: Make scoring async for better UX
3. **Rate Limiting**: Limit scoring requests
4. **Monitoring**: Track scoring accuracy
5. **Manual Review**: Allow manual score adjustment
6. **Batch Scoring**: Score multiple submissions at once

## Troubleshooting

### Service won't start
- Check Python version (3.8+)
- Install dependencies: `pip install -r requirements.txt`
- Check port 8001 is free

### Scoring fails
- Check Gemini API key
- Check MongoDB is running
- Check submission exists
- View logs for details

### Scores seem wrong
- Check question types are correct
- Review AI feedback
- Consider manual review
- Adjust scoring criteria if needed

## Future Enhancements

- [ ] Batch scoring
- [ ] Manual score override
- [ ] Score analytics dashboard
- [ ] Comparative scoring (vs other candidates)
- [ ] Custom scoring rubrics
- [ ] Multi-language support
- [ ] Code execution for coding questions
- [ ] Plagiarism detection
