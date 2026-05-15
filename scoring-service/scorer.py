import google.generativeai as genai
import json
import os
from dotenv import load_dotenv
from typing import Dict, List

load_dotenv()

# Configure Gemini API
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
genai.configure(api_key=GEMINI_API_KEY)

# Initialize model
model = genai.GenerativeModel('gemini-flash-latest')

def score_mcq_question(question: dict, user_answer: str, correct_answer: str) -> Dict:
    """
    Score MCQ question - Simple correct/incorrect
    """
    is_correct = user_answer.strip().upper() == correct_answer.strip().upper()
    
    score = 10.0 if is_correct else 0.0
    
    feedback = f"{'✓ Correct!' if is_correct else '✗ Incorrect.'} The correct answer is {correct_answer}."
    
    return {
        "score": score,
        "feedback": feedback,
        "isCorrect": is_correct
    }

def score_coding_question(question: dict, user_answer: str) -> Dict:
    """
    Score coding question using Gemini AI
    Evaluates: correctness, efficiency, code quality, best practices
    """
    
    prompt = f"""You are an expert coding interviewer. Score this coding answer on a scale of 0-10.

**QUESTION:**
{question['question']}

**CANDIDATE'S ANSWER:**
{user_answer if user_answer else "[No answer provided]"}

**SCORING CRITERIA:**
- Correctness (40%): Does the code solve the problem?
- Efficiency (20%): Is the algorithm efficient? Good time/space complexity?
- Code Quality (20%): Clean, readable, well-structured?
- Best Practices (20%): Follows language conventions, proper naming, comments?

**SCORING SCALE:**
- 9-10: Excellent - Perfect solution with optimal approach
- 7-8: Good - Correct solution with minor improvements possible
- 5-6: Average - Works but has issues (inefficiency, poor structure)
- 3-4: Below Average - Partially correct or significant issues
- 1-2: Poor - Major errors or misunderstanding
- 0: No answer or completely wrong

**OUTPUT FORMAT (JSON ONLY):**
{{
  "score": 7.5,
  "feedback": "Your solution is correct and handles the main cases well. The algorithm has O(n) time complexity which is optimal. However, consider adding edge case handling for empty inputs and using more descriptive variable names. Overall, a solid implementation.",
  "strengths": ["Correct logic", "Good efficiency"],
  "improvements": ["Add edge case handling", "Better variable names"]
}}

Respond with ONLY the JSON object, no other text:"""

    try:
        response = model.generate_content(
            prompt,
            generation_config=genai.types.GenerationConfig(
                temperature=0.3,  # Lower temperature for consistent scoring
                top_p=0.95,
                max_output_tokens=1024,
            )
        )
        
        response_text = response.text.strip()
        
        # Clean response
        if response_text.startswith("```json"):
            response_text = response_text[7:]
        elif response_text.startswith("```"):
            response_text = response_text[3:]
        if response_text.endswith("```"):
            response_text = response_text[:-3]
        
        response_text = response_text.strip()
        
        # Parse JSON
        result = json.loads(response_text)
        
        # Ensure score is within bounds
        score = max(0.0, min(10.0, float(result.get("score", 5.0))))
        
        return {
            "score": score,
            "feedback": result.get("feedback", "Code evaluated."),
            "strengths": result.get("strengths", []),
            "improvements": result.get("improvements", [])
        }
        
    except Exception as e:
        print(f"Error scoring coding question: {e}")
        # Fallback scoring
        if not user_answer or user_answer.strip() == "":
            return {
                "score": 0.0,
                "feedback": "No answer provided.",
                "strengths": [],
                "improvements": ["Provide a solution"]
            }
        else:
            return {
                "score": 5.0,
                "feedback": "Unable to automatically score. Manual review recommended.",
                "strengths": ["Answer provided"],
                "improvements": ["Requires manual review"]
            }

def score_text_question(question: dict, user_answer: str) -> Dict:
    """
    Score text/theory question using Gemini AI
    Evaluates: completeness, accuracy, depth, clarity
    """
    
    prompt = f"""You are an expert technical interviewer. Score this theoretical answer on a scale of 0-10.

**QUESTION:**
{question['question']}

**CANDIDATE'S ANSWER:**
{user_answer if user_answer else "[No answer provided]"}

**SCORING CRITERIA:**
- Completeness (30%): Covers all key aspects of the question?
- Accuracy (30%): Information is correct and precise?
- Depth (20%): Shows deep understanding vs surface-level?
- Clarity (20%): Well-explained, organized, easy to understand?

**SCORING SCALE:**
- 9-10: Excellent - Comprehensive, accurate, insightful answer
- 7-8: Good - Solid understanding with good coverage
- 5-6: Average - Basic understanding but missing depth or details
- 3-4: Below Average - Incomplete or partially incorrect
- 1-2: Poor - Significant gaps or misconceptions
- 0: No answer or completely wrong

**OUTPUT FORMAT (JSON ONLY):**
{{
  "score": 8.0,
  "feedback": "Your answer demonstrates a solid understanding of the concept. You correctly explained the main principles and provided relevant examples. To improve, you could have discussed the trade-offs and mentioned alternative approaches.",
  "strengths": ["Clear explanation", "Good examples"],
  "improvements": ["Discuss trade-offs", "Mention alternatives"]
}}

Respond with ONLY the JSON object, no other text:"""

    try:
        response = model.generate_content(
            prompt,
            generation_config=genai.types.GenerationConfig(
                temperature=0.3,
                top_p=0.95,
                max_output_tokens=1024,
            )
        )
        
        response_text = response.text.strip()
        
        # Clean response
        if response_text.startswith("```json"):
            response_text = response_text[7:]
        elif response_text.startswith("```"):
            response_text = response_text[3:]
        if response_text.endswith("```"):
            response_text = response_text[:-3]
        
        response_text = response_text.strip()
        
        # Parse JSON
        result = json.loads(response_text)
        
        # Ensure score is within bounds
        score = max(0.0, min(10.0, float(result.get("score", 5.0))))
        
        return {
            "score": score,
            "feedback": result.get("feedback", "Answer evaluated."),
            "strengths": result.get("strengths", []),
            "improvements": result.get("improvements", [])
        }
        
    except Exception as e:
        print(f"Error scoring text question: {e}")
        # Fallback scoring
        if not user_answer or user_answer.strip() == "":
            return {
                "score": 0.0,
                "feedback": "No answer provided.",
                "strengths": [],
                "improvements": ["Provide an answer"]
            }
        else:
            # Basic length-based scoring as fallback
            word_count = len(user_answer.split())
            if word_count < 20:
                score = 3.0
                feedback = "Answer is too brief. Provide more detail and explanation."
            elif word_count < 50:
                score = 5.0
                feedback = "Answer shows basic understanding but lacks depth."
            else:
                score = 6.0
                feedback = "Answer provided with reasonable detail. Manual review recommended for accurate scoring."
            
            return {
                "score": score,
                "feedback": feedback,
                "strengths": ["Answer provided"],
                "improvements": ["Requires manual review"]
            }

def score_submission(submission: dict) -> Dict:
    """
    Score entire interview submission using a SINGLE LLM call
    More efficient and consistent scoring
    """
    questions = submission.get("questions", [])
    
    print(f"📊 Scoring {len(questions)} questions in one batch...")
    
    # Build Q&A pairs for LLM
    qa_pairs = {}
    question_metadata = {}
    
    for q in questions:
        q_num = q.get("questionNumber", 0)
        q_key = f"Q{q_num}"
        
        qa_pairs[q_key] = {
            "question": q.get("question", ""),
            "answer": q.get("answer", ""),
            "type": q.get("type", "text"),
            "correctAnswer": q.get("correctAnswer", None)
        }
        
        question_metadata[q_key] = {
            "questionId": q.get("questionId", ""),
            "questionNumber": q_num,
            "questionType": q.get("type", "text"),
            "question": q.get("question", ""),
            "userAnswer": q.get("answer", ""),
            "correctAnswer": q.get("correctAnswer", None)
        }
    
    # Score all questions in one LLM call
    scores = score_all_questions_batch(qa_pairs)
    
    # Build question scores
    question_scores = []
    total_score = 0.0
    
    for q_key, score_data in scores.items():
        metadata = question_metadata.get(q_key, {})
        
        question_score = {
            "questionId": metadata.get("questionId", ""),
            "questionNumber": metadata.get("questionNumber", 0),
            "questionType": metadata.get("questionType", "text"),
            "question": metadata.get("question", ""),
            "userAnswer": metadata.get("userAnswer", ""),
            "correctAnswer": metadata.get("correctAnswer", None),
            "score": score_data.get("score", 0.0),
            "maxScore": 10.0,
            "feedback": score_data.get("feedback", "")
        }
        
        question_scores.append(question_score)
        total_score += score_data.get("score", 0.0)
        
        print(f"  {q_key}: {score_data.get('score', 0.0)}/10")
    
    # Calculate percentage
    max_score = len(questions) * 10.0
    percentage = (total_score / max_score * 100) if max_score > 0 else 0
    
    # Generate overall feedback
    overall_feedback = generate_overall_feedback(total_score, max_score, question_scores)
    
    print(f"✅ Total Score: {total_score}/{max_score} ({percentage:.1f}%)")
    
    return {
        "questionScores": question_scores,
        "totalScore": total_score,
        "maxScore": max_score,
        "percentage": percentage,
        "overallFeedback": overall_feedback
    }

def score_all_questions_batch(qa_pairs: Dict) -> Dict:
    """
    Score all questions in a single LLM call
    Input: {"Q1": {"question": "...", "answer": "...", "type": "mcq", "correctAnswer": "A"}, ...}
    Output: {"Q1": {"score": 8.5, "feedback": "..."}, "Q2": {...}, ...}
    """
    
    # Build the prompt with all Q&A pairs
    prompt = """You are an expert interviewer scoring a technical interview. Score ALL questions in one response.

**QUESTIONS AND ANSWERS:**
"""
    
    for q_key, qa in qa_pairs.items():
        prompt += f"\n{q_key}:"
        prompt += f"\n  Type: {qa['type']}"
        prompt += f"\n  Question: {qa['question']}"
        prompt += f"\n  Answer: {qa['answer'] if qa['answer'] else '[No answer]'}"
        if qa.get('correctAnswer'):
            prompt += f"\n  Correct Answer: {qa['correctAnswer']}"
        prompt += "\n"
    
    prompt += """
**SCORING CRITERIA - BE STRICT:**

For MCQ (Multiple Choice):
- 10 points ONLY if answer matches exactly
- 0 points for any other answer

For Coding Questions (BE STRICT):
- 10: Perfect - Optimal solution, handles all cases, clean code
- 8-9: Very Good - Correct solution with minor style issues
- 6-7: Good - Works but inefficient or missing edge cases
- 4-5: Below Average - Partially works, has bugs
- 2-3: Poor - Wrong approach or major errors
- 0-1: Very Poor - Completely wrong or no answer

For Text/Theory Questions (BE STRICT):
- 10: Perfect - Complete, accurate, detailed, insightful
- 8-9: Very Good - Comprehensive with minor gaps
- 6-7: Good - Covers main points but lacks depth
- 4-5: Below Average - Superficial or missing key points
- 2-3: Poor - Incomplete or partially incorrect
- 0-1: Very Poor - Wrong or no answer

**IMPORTANT:**
- If answer is empty or just whitespace: 0 points
- If answer is completely wrong: 0-2 points
- If answer is vague or too brief: 2-4 points
- Only give 8+ for truly excellent answers
- Be critical and strict in evaluation

**OUTPUT FORMAT (JSON ONLY, NO OTHER TEXT):**
{
  "Q1": {"score": 10.0, "feedback": "Correct answer!"},
  "Q2": {"score": 7.5, "feedback": "Good solution but could improve..."},
  "Q3": {"score": 8.0, "feedback": "Solid explanation..."},
  ...
}

**RULES:**
1. Score each question 0-10
2. Provide brief, specific feedback
3. Be consistent and fair
4. Return ONLY the JSON object
5. NO markdown, NO code blocks, NO explanations

Score all questions now:"""

    try:
        response = model.generate_content(
            prompt,
            generation_config=genai.types.GenerationConfig(
                temperature=0.2,  # Lower temperature for more consistent JSON
                top_p=0.9,
                max_output_tokens=2048,
            )
        )
        
        response_text = response.text.strip()
        
        # More aggressive cleaning
        if response_text.startswith("```json"):
            response_text = response_text[7:]
        elif response_text.startswith("```"):
            response_text = response_text[3:]
        if response_text.endswith("```"):
            response_text = response_text[:-3]
        
        response_text = response_text.strip()
        
        # Remove trailing commas before closing braces/brackets
        import re
        response_text = re.sub(r',(\s*[}\]])', r'\1', response_text)
        
        # Fix common JSON issues
        # Replace single quotes with double quotes
        response_text = response_text.replace("'", '"')
        
        # Remove any text before first { or after last }
        start_idx = response_text.find('{')
        end_idx = response_text.rfind('}')
        if start_idx != -1 and end_idx != -1:
            response_text = response_text[start_idx:end_idx+1]
        
        # Try to parse JSON
        try:
            result = json.loads(response_text)
        except json.JSONDecodeError as json_err:
            print(f"⚠️ JSON parse error: {json_err}")
            print(f"Response text: {response_text[:200]}...")
            # Try to fix and parse again
            raise
        
        # Validate and ensure all questions have scores
        for q_key in qa_pairs.keys():
            if q_key not in result:
                result[q_key] = {"score": 0.0, "feedback": "No score provided"}
            else:
                # Ensure score is within bounds
                result[q_key]["score"] = max(0.0, min(10.0, float(result[q_key].get("score", 0.0))))
                if "feedback" not in result[q_key]:
                    result[q_key]["feedback"] = "Scored"
        
        return result
        
    except Exception as e:
        print(f"❌ Error in batch scoring: {e}")
        print(f"Falling back to individual question scoring...")
        
        # Return fallback scores - BE STRICT
        fallback = {}
        for q_key, qa in qa_pairs.items():
            if qa['type'] in ['mcq', 'multiple-choice'] and qa.get('correctAnswer'):
                # Simple MCQ scoring
                user_ans = qa['answer'].strip().upper() if qa['answer'] else ""
                correct_ans = qa['correctAnswer'].strip().upper()
                if user_ans == correct_ans:
                    fallback[q_key] = {"score": 10.0, "feedback": "Correct!"}
                else:
                    fallback[q_key] = {"score": 0.0, "feedback": f"Incorrect. Correct answer: {correct_ans}"}
            else:
                # Strict scoring for other types
                answer = qa['answer'].strip() if qa['answer'] else ""
                if not answer:
                    fallback[q_key] = {"score": 0.0, "feedback": "No answer provided."}
                elif len(answer) < 20:
                    fallback[q_key] = {"score": 2.0, "feedback": "Answer too brief. Needs more detail."}
                elif len(answer) < 50:
                    fallback[q_key] = {"score": 4.0, "feedback": "Basic answer. Lacks depth and detail."}
                else:
                    fallback[q_key] = {"score": 5.0, "feedback": "Answer provided. Automatic scoring failed - manual review recommended."}
        
        return fallback

def generate_overall_feedback(total_score: float, max_score: float, question_scores: List[Dict]) -> str:
    """Generate overall performance feedback"""
    percentage = (total_score / max_score * 100) if max_score > 0 else 0
    
    # Performance level
    if percentage >= 90:
        level = "Excellent"
        message = "Outstanding performance! You demonstrated strong knowledge across all areas."
    elif percentage >= 75:
        level = "Good"
        message = "Good performance overall. You showed solid understanding of most concepts."
    elif percentage >= 60:
        level = "Average"
        message = "Average performance. There's room for improvement in several areas."
    elif percentage >= 40:
        level = "Below Average"
        message = "Below average performance. Consider reviewing the fundamental concepts."
    else:
        level = "Needs Improvement"
        message = "Significant improvement needed. Focus on building stronger foundations."
    
    # Count by type
    mcq_scores = [q for q in question_scores if q["questionType"] in ["mcq", "multiple-choice"]]
    coding_scores = [q for q in question_scores if q["questionType"] == "coding"]
    text_scores = [q for q in question_scores if q["questionType"] == "text"]
    
    mcq_avg = sum(q["score"] for q in mcq_scores) / len(mcq_scores) if mcq_scores else 0
    coding_avg = sum(q["score"] for q in coding_scores) / len(coding_scores) if coding_scores else 0
    text_avg = sum(q["score"] for q in text_scores) / len(text_scores) if text_scores else 0
    
    feedback = f"{level}: {message}\n\n"
    feedback += f"Score Breakdown:\n"
    feedback += f"- Multiple Choice: {mcq_avg:.1f}/10 average\n"
    feedback += f"- Coding Questions: {coding_avg:.1f}/10 average\n"
    feedback += f"- Theory Questions: {text_avg:.1f}/10 average\n"
    
    return feedback
