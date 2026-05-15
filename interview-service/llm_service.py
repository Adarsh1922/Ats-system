import google.generativeai as genai
import json
import os
from dotenv import load_dotenv
from typing import List, Dict

load_dotenv()

# Configure Gemini API
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
genai.configure(api_key=GEMINI_API_KEY)

# Initialize model
model = genai.GenerativeModel('gemini-flash-latest')

def generate_questions(resume: str, job_description: str, github_files: List[Dict]) -> List[Dict]:
    """
    Generate 10 interview questions using Gemini API with structured output
    """
    
    # Format GitHub code context
    code_context = ""
    for idx, file in enumerate(github_files, 1):
        code_context += f"\n\n### File {idx}: {file['filePath']} ({file['repository']})\n"
        code_context += f"Language: {file['extension']}\n"
        code_context += "```\n"
        code_context += "\n".join(file['lines'][:50])  # First 50 lines
        code_context += "\n```\n"
    
    # Create prompt
    prompt = f"""You are an expert technical interviewer. Generate exactly 10 interview questions based on the candidate's profile.

**CANDIDATE RESUME:**
{resume[:2000]}

**JOB DESCRIPTION:**
{job_description[:1500]}

**CANDIDATE'S CODE PROJECTS:**
{code_context[:3000]}

**INSTRUCTIONS:**
Generate exactly 10 questions with the following distribution:
- 4 MCQ (Multiple Choice Questions) - Theory/Concept based with EXACTLY 4 OPTIONS (A, B, C, D)
- 3 Coding Questions - Practical coding problems
- 3 Text Questions - Open-ended theoretical questions

**CRITICAL: You MUST respond with ONLY valid JSON. No markdown, no code blocks, no explanations. NO TRAILING COMMAS.**

**OUTPUT FORMAT (JSON ONLY - NO TRAILING COMMAS):**
{{
  "questions": [
    {{
      "id": 1,
      "type": "mcq",
      "question": "What is the time complexity of...",
      "options": [
        {{"option": "A", "text": "O(n)"}},
        {{"option": "B", "text": "O(log n)"}},
        {{"option": "C", "text": "O(n^2)"}},
        {{"option": "D", "text": "O(1)"}}
      ],
      "correctAnswer": "B"
    }},
    {{
      "id": 2,
      "type": "coding",
      "question": "Write a function to...",
      "language": "python"
    }},
    {{
      "id": 3,
      "type": "text",
      "question": "Explain the concept of..."
    }}
  ]
}}

**RULES:**
1. Each question MUST have an "id" (1-10)
2. Each question MUST have a "type" (mcq, coding, or text)
3. MCQ questions MUST have EXACTLY 4 OPTIONS (A, B, C, D) - NOT 5, NOT 3, EXACTLY 4
4. MCQ correctAnswer must be one of: A, B, C, or D (NOT E)
5. Coding questions MUST specify a "language" (python, javascript, java, cpp)
6. Text questions are open-ended, no options needed
7. Questions should be relevant to the resume, job description, and code projects
8. Make questions progressively challenging
9. RESPOND WITH ONLY THE JSON OBJECT, NO OTHER TEXT
10. DO NOT USE TRAILING COMMAS - they break JSON parsing
11. Ensure all JSON is valid and parseable

Generate the questions now (VALID JSON ONLY, NO TRAILING COMMAS):"""

    try:
        # Generate content
        response = model.generate_content(
            prompt,
            generation_config=genai.types.GenerationConfig(
                temperature=0.7,
                top_p=0.95,
                top_k=40,
                max_output_tokens=4096,
            )
        )
        
        # Extract JSON from response
        response_text = response.text.strip()
        
        # Remove markdown code blocks if present
        if response_text.startswith("```json"):
            response_text = response_text[7:]
        elif response_text.startswith("```"):
            response_text = response_text[3:]
        
        if response_text.endswith("```"):
            response_text = response_text[:-3]
        
        response_text = response_text.strip()
        
        # Fix common JSON issues
        # Remove trailing commas before closing brackets/braces
        import re
        response_text = re.sub(r',(\s*[}\]])', r'\1', response_text)
        
        # Parse JSON
        result = json.loads(response_text)
        
        # Validate structure
        if "questions" not in result:
            raise ValueError("Response missing 'questions' field")
        
        questions = result["questions"]
        
        # Validate each question
        for q in questions:
            if "id" not in q or "type" not in q or "question" not in q:
                raise ValueError(f"Invalid question structure: {q}")
            
            if q["type"] == "mcq":
                if "options" not in q or "correctAnswer" not in q:
                    raise ValueError(f"MCQ missing options or correctAnswer: {q}")
                
                # Accept 4 or 5 options (Gemini sometimes generates 5)
                num_options = len(q["options"])
                if num_options < 4 or num_options > 5:
                    raise ValueError(f"MCQ must have 4-5 options, got {num_options}: {q}")
                
                # If 5 options, keep only first 4 (A, B, C, D)
                if num_options == 5:
                    print(f"⚠ Question {q['id']} has 5 options, keeping first 4")
                    q["options"] = q["options"][:4]
                    # Adjust correct answer if it was E
                    if q["correctAnswer"] == "E":
                        q["correctAnswer"] = "D"  # Default to D if E was correct
            
            if q["type"] == "coding":
                if "language" not in q:
                    q["language"] = "python"  # Default to python
        
        print(f"✅ Successfully generated {len(questions)} questions")
        return questions
    
    except json.JSONDecodeError as e:
        print(f"❌ JSON Parse Error: {e}")
        print(f"📄 Response text (first 500 chars): {response_text[:500]}")
        print(f"📄 Response text (last 500 chars): {response_text[-500:]}")
        print("⚠ Using fallback questions...")
        # Return fallback questions
        return get_fallback_questions()
    
    except Exception as e:
        print(f"❌ Error generating questions: {e}")
        print("⚠ Using fallback questions...")
        return get_fallback_questions()

def get_fallback_questions() -> List[Dict]:
    """Fallback questions if LLM fails"""
    return [
        {
            "id": 1,
            "type": "mcq",
            "question": "What is the time complexity of binary search?",
            "options": [
                {"option": "A", "text": "O(n)"},
                {"option": "B", "text": "O(log n)"},
                {"option": "C", "text": "O(n^2)"},
                {"option": "D", "text": "O(1)"}
            ],
            "correctAnswer": "B"
        },
        {
            "id": 2,
            "type": "coding",
            "question": "Write a function to reverse a string without using built-in reverse methods.",
            "language": "python"
        },
        {
            "id": 3,
            "type": "text",
            "question": "Explain the difference between synchronous and asynchronous programming."
        },
        {
            "id": 4,
            "type": "mcq",
            "question": "Which data structure uses LIFO (Last In First Out)?",
            "options": [
                {"option": "A", "text": "Queue"},
                {"option": "B", "text": "Stack"},
                {"option": "C", "text": "Array"},
                {"option": "D", "text": "Linked List"}
            ],
            "correctAnswer": "B"
        },
        {
            "id": 5,
            "type": "coding",
            "question": "Implement a function to find the maximum element in an array.",
            "language": "javascript"
        },
        {
            "id": 6,
            "type": "text",
            "question": "Describe your experience with version control systems like Git."
        },
        {
            "id": 7,
            "type": "mcq",
            "question": "What does REST stand for in API design?",
            "options": [
                {"option": "A", "text": "Representational State Transfer"},
                {"option": "B", "text": "Remote Execution State Transfer"},
                {"option": "C", "text": "Rapid Execution Service Transfer"},
                {"option": "D", "text": "Resource Execution State Transfer"}
            ],
            "correctAnswer": "A"
        },
        {
            "id": 8,
            "type": "coding",
            "question": "Write a function to check if a string is a palindrome.",
            "language": "python"
        },
        {
            "id": 9,
            "type": "text",
            "question": "What are the key principles of Object-Oriented Programming?"
        },
        {
            "id": 10,
            "type": "mcq",
            "question": "Which HTTP method is used to update a resource?",
            "options": [
                {"option": "A", "text": "GET"},
                {"option": "B", "text": "POST"},
                {"option": "C", "text": "PUT"},
                {"option": "D", "text": "DELETE"}
            ],
            "correctAnswer": "C"
        }
    ]
