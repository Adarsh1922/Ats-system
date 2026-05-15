import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

interface ATSScoreResult {
  overallScore: number;
  categoryScores: {
    formatting: number;
    keywords: number;
    experience: number;
    education: number;
    skills: number;
    achievements: number;
  };
  strengths: string[];
  improvements: string[];
  keywordMatches: string[];
  missingKeywords: string[];
  detailedFeedback: string;
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const jobDescription = formData.get('jobDescription') as string || '';

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    // Read file content
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    
    // Convert to base64 for Gemini
    const base64Data = buffer.toString('base64');
    const mimeType = file.type;

    // Initialize Gemini model
    const model = genAI.getGenerativeModel({ model: 'gemini-flash-latest' });

    // Create comprehensive ATS scoring prompt
    const prompt = `You are an expert ATS (Applicant Tracking System) analyzer and resume reviewer. Analyze this resume and provide a comprehensive ATS score.

${jobDescription ? `**JOB DESCRIPTION:**\n${jobDescription}\n\n` : ''}

**SCORING CRITERIA (0-100 scale):**

1. **Formatting & Structure (0-100):**
   - Clean, ATS-friendly format
   - Proper sections (Contact, Summary, Experience, Education, Skills)
   - No images, tables, or complex formatting
   - Consistent formatting and spacing
   - Appropriate length (1-2 pages)

2. **Keywords & Relevance (0-100):**
   - Industry-specific keywords
   - Technical skills mentioned
   - Action verbs and power words
   - Job-relevant terminology
   ${jobDescription ? '- Match with job description keywords' : ''}

3. **Experience & Impact (0-100):**
   - Quantifiable achievements
   - Clear job responsibilities
   - Progressive career growth
   - Relevant work experience
   - Impact-driven descriptions

4. **Education & Certifications (0-100):**
   - Relevant degrees
   - Certifications and training
   - Academic achievements
   - Continuing education

5. **Skills & Competencies (0-100):**
   - Technical skills clearly listed
   - Soft skills demonstrated
   - Tools and technologies
   - Domain expertise

6. **Achievements & Results (0-100):**
   - Measurable outcomes
   - Awards and recognition
   - Project successes
   - Quantified results (%, $, numbers)

**ANALYSIS REQUIREMENTS:**
- Provide scores for each category (0-100)
- Calculate overall ATS score (weighted average)
- List 5-7 key strengths
- List 5-7 areas for improvement
- Identify keyword matches (if job description provided)
- Suggest missing keywords
- Provide detailed, actionable feedback

**OUTPUT FORMAT (JSON ONLY):**
{
  "overallScore": 75,
  "categoryScores": {
    "formatting": 85,
    "keywords": 70,
    "experience": 80,
    "education": 75,
    "skills": 72,
    "achievements": 68
  },
  "strengths": [
    "Clear and concise formatting",
    "Strong technical skills section",
    "Quantified achievements in recent roles",
    "Relevant certifications listed",
    "Good use of action verbs"
  ],
  "improvements": [
    "Add more industry-specific keywords",
    "Include metrics for earlier positions",
    "Expand on leadership experience",
    "Add a professional summary",
    "Include more technical tools/frameworks"
  ],
  "keywordMatches": [
    "JavaScript", "React", "Node.js", "AWS", "Agile"
  ],
  "missingKeywords": [
    "TypeScript", "Docker", "CI/CD", "Microservices"
  ],
  "detailedFeedback": "Your resume shows strong technical experience with good quantification of achievements. The formatting is clean and ATS-friendly. To improve your score, focus on adding more industry keywords, especially in the skills section. Consider adding a professional summary at the top. Your recent positions are well-detailed, but earlier roles could benefit from more specific metrics and outcomes."
}

**IMPORTANT:**
- Be realistic and constructive
- Scores should reflect actual resume quality
- Provide specific, actionable feedback
- Consider ATS parsing capabilities
- Return ONLY valid JSON, no markdown or extra text`;

    // Generate content with the resume
    const result = await model.generateContent([
      {
        inlineData: {
          mimeType: mimeType,
          data: base64Data
        }
      },
      prompt
    ]);

    const response = await result.response;
    let responseText = response.text().trim();

    // Clean the response
    if (responseText.startsWith('```json')) {
      responseText = responseText.slice(7);
    } else if (responseText.startsWith('```')) {
      responseText = responseText.slice(3);
    }
    if (responseText.endsWith('```')) {
      responseText = responseText.slice(0, -3);
    }
    responseText = responseText.trim();

    // Parse the JSON response
    const scoreResult: ATSScoreResult = JSON.parse(responseText);

    // Validate scores are within 0-100 range
    scoreResult.overallScore = Math.max(0, Math.min(100, scoreResult.overallScore));
    Object.keys(scoreResult.categoryScores).forEach(key => {
      const categoryKey = key as keyof typeof scoreResult.categoryScores;
      scoreResult.categoryScores[categoryKey] = Math.max(0, Math.min(100, scoreResult.categoryScores[categoryKey]));
    });

    return NextResponse.json({
      success: true,
      result: scoreResult
    });

  } catch (error) {
    console.error('ATS Scoring Error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to score resume',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
