'use client';
import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { InterviewHeader } from '@/components/interview/session/InterviewHeader';
import { QuestionNavigator } from '@/components/interview/session/QuestionNavigator';
import { QuestionDisplay } from '@/components/interview/session/QuestionDisplay';
import { InterviewControls } from '@/components/interview/session/InterviewControls';
import { mockQuestions } from '@/lib/mockInterviewData';
import { QuestionState, Answer } from '@/types/interview';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { ProctoringProvider, useProctoringContext } from '@/components/proctoring/ProctoringProvider';
import { WebcamPreview } from '@/components/proctoring/WebcamPreview';

// Define CurrentUser type locally to avoid import issues
type CurrentUser = {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
};

const INTERVIEW_DURATION = 45 * 60; // 45 minutes in seconds

// Inner component that uses proctoring context
const InterviewSessionContent = () => {
  const router = useRouter();
  const { user: currentUser, loading: userLoading, isAuthenticated } = useCurrentUser();
  const user = currentUser; // Alias for compatibility
  const [showExitPrompt, setShowExitPrompt] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(INTERVIEW_DURATION);
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [questionStates, setQuestionStates] = useState<Record<string, QuestionState>>({});
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [proctoringStarted, setProctoringStarted] = useState(false);

  // Proctoring context
  const { 
    isConnected, 
    isActive, 
    warningCount, 
    isTerminated,
    startProctoring, 
    stopProctoring 
  } = useProctoringContext();

  // Check authentication and redirect if not authenticated
  useEffect(() => {
    if (!userLoading && !isAuthenticated) {
      console.warn('User not authenticated, redirecting to sign-in');
      router.push('/auth/signin');
    }
  }, [userLoading, isAuthenticated, router]);

  // Start proctoring when user is authenticated and questions are loaded
  useEffect(() => {
    const initProctoring = async () => {
      if (user && !loading && !proctoringStarted && !isActive) {
        try {
          await startProctoring((user as CurrentUser).id);
          setProctoringStarted(true);
          console.log('[Interview] Proctoring started');
        } catch (error) {
          console.error('[Interview] Failed to start proctoring:', error);
          // Continue without proctoring if it fails
        }
      }
    };

    initProctoring();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, loading, proctoringStarted, isActive]);

  // Handle proctoring termination
  useEffect(() => {
    if (isTerminated) {
      // Auto-submit interview when terminated
      handleAutoSubmit();
    }
  }, [isTerminated]);

  // Load generated questions from sessionStorage
  useEffect(() => {
    const generatedQuestions = sessionStorage.getItem('generatedQuestions');
    
    if (generatedQuestions) {
      try {
        const parsedQuestions = JSON.parse(generatedQuestions);
        console.log('Loaded questions:', parsedQuestions);
        
        // Transform questions to match expected format
        const transformedQuestions = parsedQuestions.map((q: any, index: number) => {
          // Map backend type to frontend type
          let questionType = q.type;
          if (q.type === 'mcq') {
            questionType = 'multiple-choice';
          }
          
          // Transform MCQ options from [{option: "A", text: "..."}, ...] to ["A. ...", ...]
          let transformedOptions = undefined;
          if (q.type === 'mcq' && q.options) {
            transformedOptions = q.options.map((opt: any) => `${opt.option}. ${opt.text}`);
          }
          
          return {
            id: `q${q.id}`,
            questionNumber: q.id,
            question: q.question,
            type: questionType,
            category: 'General', // Default category
            difficulty: 'medium', // Default difficulty (lowercase)
            points: 10, // Default points
            options: transformedOptions,
            correctAnswer: q.correctAnswer || undefined,
            language: q.language || undefined,
          };
        });
        
        setQuestions(transformedQuestions);
        
        // Initialize question states
        const initialStates: Record<string, QuestionState> = {};
        transformedQuestions.forEach((q: any) => {
          initialStates[q.id] = {
            questionId: q.id,
            status: 'not-visited',
            flagged: false,
            timeSpent: 0,
          };
        });
        setQuestionStates(initialStates);
        setLoading(false);
      } catch (error) {
        console.error('Error parsing questions:', error);
        // Fallback to mock questions
        setQuestions(mockQuestions);
        const initialStates: Record<string, QuestionState> = {};
        mockQuestions.forEach((q) => {
          initialStates[q.id] = {
            questionId: q.id,
            status: 'not-visited',
            flagged: false,
            timeSpent: 0,
          };
        });
        setQuestionStates(initialStates);
        setLoading(false);
      }
    } else {
      console.warn('No generated questions found, using mock questions');
      // Fallback to mock questions
      setQuestions(mockQuestions);
      const initialStates: Record<string, QuestionState> = {};
      mockQuestions.forEach((q) => {
        initialStates[q.id] = {
          questionId: q.id,
          status: 'not-visited',
          flagged: false,
          timeSpent: 0,
        };
      });
      setQuestionStates(initialStates);
      setLoading(false);
    }
  }, []);

  // Timer countdown
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fullscreen management - removed auto-request to fix browser denial
  useEffect(() => {
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setShowExitPrompt(true);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setShowExitPrompt(true);
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('keydown', handleKeyDown, { capture: true });

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('keydown', handleKeyDown, { capture: true });
    };
  }, []);

  // Mark current question as visited
  useEffect(() => {
    const currentQuestion = questions[currentQuestionIndex];
    if (currentQuestion && questionStates[currentQuestion.id]?.status === 'not-visited') {
      setQuestionStates((prev) => ({
        ...prev,
        [currentQuestion.id]: {
          ...prev[currentQuestion.id],
          status: 'visited',
        },
      }));
    }
  }, [currentQuestionIndex, questionStates, questions]);

  const handleExitConfirm = async () => {
    // Stop proctoring
    await stopProctoring();
    
    if (document.exitFullscreen) {
      document.exitFullscreen();
    }
    router.push('/interview');
  };

  const handleExitCancel = async () => {
    setShowExitPrompt(false);
    if (document.documentElement.requestFullscreen) {
      await document.documentElement.requestFullscreen();
    }
  };

  const handleAnswerChange = (questionId: string, answer: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: {
        questionId,
        answer,
      },
    }));

    // Update question state to answered
    setQuestionStates((prev) => ({
      ...prev,
      [questionId]: {
        ...prev[questionId],
        status: 'answered',
        answer,
      },
    }));
  };

  const handleQuestionNavigate = (index: number) => {
    setCurrentQuestionIndex(index);
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleMarkForReview = () => {
    const currentQuestion = questions[currentQuestionIndex];
    setQuestionStates((prev) => ({
      ...prev,
      [currentQuestion.id]: {
        ...prev[currentQuestion.id],
        flagged: !prev[currentQuestion.id].flagged,
      },
    }));
  };

  const handleClearAnswer = () => {
    const currentQuestion = questions[currentQuestionIndex];
    const newAnswers = { ...answers };
    delete newAnswers[currentQuestion.id];
    setAnswers(newAnswers);

    setQuestionStates((prev) => ({
      ...prev,
      [currentQuestion.id]: {
        ...prev[currentQuestion.id],
        status: 'visited',
        answer: undefined,
      },
    }));
  };

  const handleSubmitInterview = () => {
    setShowSubmitConfirm(true);
  };

  const handleConfirmSubmit = async () => {
    // Ensure user is authenticated before submitting
    if (!user || !isAuthenticated) {
      alert('Authentication required. Please sign in to submit your interview.');
      router.push('/auth/signin');
      return;
    }

    // Stop proctoring before submitting
    await stopProctoring();

    // Get interview context (job info if available)
    let interviewContext: any = {};
    try {
      const contextStr = sessionStorage.getItem('interviewContext');
      if (contextStr) {
        interviewContext = JSON.parse(contextStr);
      }
    } catch (error) {
      console.error('Error parsing interview context:', error);
    }

    // Prepare submission data with authenticated user info
    // Type assertion since we've verified user exists above
    const authenticatedUser = user as CurrentUser;
    const submissionData = {
      userId: authenticatedUser.id,
      candidateEmail: authenticatedUser.email,
      candidateName: authenticatedUser.name || 'User',
      timeSpent: INTERVIEW_DURATION - timeRemaining,
      totalQuestions: questions.length,
      answeredQuestions: answeredCount,
      proctoringWarnings: warningCount, // Include proctoring warnings
      proctoringTerminated: isTerminated,
      interviewContext: {
        jobId: interviewContext.jobId,
        jobTitle: interviewContext.jobTitle,
        recruiterId: interviewContext.recruiterId,
      },
      questions: questions.map((q) => ({
        questionId: q.id,
        questionNumber: q.questionNumber,
        question: q.question,
        type: q.type,
        category: q.category,
        difficulty: q.difficulty,
        points: q.points,
        answer: answers[q.id]?.answer || '',
        status: questionStates[q.id]?.status || 'not-visited',
        flagged: questionStates[q.id]?.flagged || false,
      })),
      summary: {
        completionRate: Math.round((answeredCount / questions.length) * 100),
        totalPoints: questions.reduce((sum, q) => sum + q.points, 0),
        earnedPoints: 0, // TODO: Calculate based on correct answers
      },
    };

    try {
      // Submit to MongoDB
      const response = await fetch('/api/interview/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(submissionData),
      });

      const result = await response.json();

      if (result.success) {
        // Save to session storage for results page
        const interviewData = {
          answers,
          questionStates,
          timeSpent: INTERVIEW_DURATION - timeRemaining,
          submittedAt: Date.now(),
          submissionId: result.submissionId,
          proctoringWarnings: warningCount,
          proctoringTerminated: isTerminated,
        };

        sessionStorage.setItem('interviewResults', JSON.stringify(interviewData));

        if (document.exitFullscreen) {
          document.exitFullscreen();
        }

        // Navigate to results page
        router.push('/interview/results');
      } else {
        alert('Failed to submit interview. Please try again.');
      }
    } catch (error) {
      console.error('Error submitting interview:', error);
      alert('Error submitting interview. Please try again.');
    }
  };

  const handleAutoSubmit = useCallback(async () => {
    // If user is not authenticated, just redirect (shouldn't happen due to auth guard)
    if (!user || !isAuthenticated) {
      console.error('Auto-submit failed: user not authenticated');
      router.push('/auth/signin');
      return;
    }

    // Stop proctoring
    await stopProctoring();

    // Get interview context (job info if available)
    let interviewContext: any = {};
    try {
      const contextStr = sessionStorage.getItem('interviewContext');
      if (contextStr) {
        interviewContext = JSON.parse(contextStr);
      }
    } catch (error) {
      console.error('Error parsing interview context:', error);
    }

    // Prepare submission data with authenticated user info
    // Type assertion since we've verified user exists above
    const authenticatedUser = user as CurrentUser;
    const submissionData = {
      userId: authenticatedUser.id,
      candidateEmail: authenticatedUser.email,
      candidateName: authenticatedUser.name || 'User',
      timeSpent: INTERVIEW_DURATION,
      totalQuestions: questions.length,
      answeredQuestions: Object.values(questionStates).filter(s => s.status === 'answered').length,
      proctoringWarnings: warningCount,
      proctoringTerminated: isTerminated,
      interviewContext: {
        jobId: interviewContext.jobId,
        jobTitle: interviewContext.jobTitle,
        recruiterId: interviewContext.recruiterId,
      },
      questions: questions.map((q) => ({
        questionId: q.id,
        questionNumber: q.questionNumber,
        question: q.question,
        type: q.type,
        category: q.category,
        difficulty: q.difficulty,
        points: q.points,
        answer: answers[q.id]?.answer || '',
        status: questionStates[q.id]?.status || 'not-visited',
        flagged: questionStates[q.id]?.flagged || false,
      })),
      summary: {
        completionRate: Math.round((Object.values(questionStates).filter(s => s.status === 'answered').length / questions.length) * 100),
        totalPoints: questions.reduce((sum, q) => sum + q.points, 0),
        earnedPoints: 0,
      },
    };

    try {
      // Submit to MongoDB
      await fetch('/api/interview/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(submissionData),
      });
    } catch (error) {
      console.error('Error auto-submitting interview:', error);
    }

    const interviewData = {
      answers,
      questionStates,
      timeSpent: INTERVIEW_DURATION,
      submittedAt: Date.now(),
      autoSubmitted: true,
      proctoringWarnings: warningCount,
      proctoringTerminated: isTerminated,
    };

    sessionStorage.setItem('interviewResults', JSON.stringify(interviewData));

    if (document.exitFullscreen) {
      document.exitFullscreen();
    }

    router.push('/interview/results');
  }, [user, isAuthenticated, questions, questionStates, answers, warningCount, isTerminated, stopProctoring, router]);

  const currentQuestion = questions[currentQuestionIndex];
  const currentAnswer = answers[currentQuestion?.id]?.answer || '';

  // Calculate statistics
  const answeredCount = Object.values(questionStates).filter(
    (s) => s.status === 'answered'
  ).length;
  const flaggedCount = Object.values(questionStates).filter((s) => s.flagged).length;

  // Show loading state for authentication or questions
  if (userLoading || loading) {
    return (
      <div className="w-full h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">
            {userLoading ? 'Authenticating...' : 'Loading interview questions...'}
          </p>
        </div>
      </div>
    );
  }

  // Redirect if not authenticated (backup check)
  if (!isAuthenticated || !user) {
    return null; // Will redirect via useEffect
  }

  return (
    <div className="w-full h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex flex-col overflow-hidden">
      {/* Header */}
      <InterviewHeader
        timeRemaining={timeRemaining}
        totalQuestions={questions.length}
        answeredCount={answeredCount}
        onSubmit={handleSubmitInterview}
      />

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Question Navigator Sidebar */}
        <QuestionNavigator
          questions={questions}
          currentIndex={currentQuestionIndex}
          questionStates={questionStates}
          onNavigate={handleQuestionNavigate}
          answeredCount={answeredCount}
          flaggedCount={flaggedCount}
        />

        {/* Question Display Area */}
        <div className="flex-1 overflow-y-auto p-6">
          <QuestionDisplay
            question={currentQuestion}
            answer={currentAnswer}
            onAnswerChange={handleAnswerChange}
            questionState={questionStates[currentQuestion?.id]}
          />
        </div>
      </div>

      {/* Bottom Controls */}
      <InterviewControls
        currentIndex={currentQuestionIndex}
        totalQuestions={questions.length}
        onPrevious={handlePrevious}
        onNext={handleNext}
        onMarkForReview={handleMarkForReview}
        onClearAnswer={handleClearAnswer}
        isMarkedForReview={questionStates[currentQuestion?.id]?.flagged}
        hasAnswer={!!currentAnswer}
      />

      {/* Exit Confirmation Modal */}
      {showExitPrompt && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-2xl shadow-2xl max-w-md w-full mx-4">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">⚠️</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Exit Interview?</h2>
              <p className="text-gray-600">
                Are you sure you want to exit? Your progress will be lost.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                className="flex-1 px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                onClick={handleExitCancel}
              >
                Continue Interview
              </button>
              <button
                className="flex-1 px-6 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors font-medium"
                onClick={handleExitConfirm}
              >
                Exit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Submit Confirmation Modal */}
      {showSubmitConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-2xl shadow-2xl max-w-md w-full mx-4">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">📝</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Submit Interview?</h2>
              <p className="text-gray-600 mb-4">
                You have answered {answeredCount} out of {questions.length} questions.
              </p>
              {answeredCount < questions.length && (
                <p className="text-orange-600 text-sm">
                  ⚠️ You have {questions.length - answeredCount} unanswered questions.
                </p>
              )}
            </div>
            <div className="flex gap-3">
              <button
                className="flex-1 px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                onClick={() => setShowSubmitConfirm(false)}
              >
                Review Answers
              </button>
              <button
                className="flex-1 px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-medium"
                onClick={handleConfirmSubmit}
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Webcam Preview */}
      <WebcamPreview isActive={isActive} isConnected={isConnected} />
    </div>
  );
};

// Main component wrapped with ProctoringProvider
const InterviewSession = () => {
  const { user } = useCurrentUser();
  const router = useRouter();

  // Get profile image URL from user or session storage
  const getProfileImageUrl = () => {
    if (user?.image) return user.image;
    // Try to get from session storage (set during interview setup)
    // Check if we're in the browser before accessing sessionStorage
    if (typeof window !== 'undefined') {
      const context = sessionStorage.getItem('interviewContext');
      if (context) {
        try {
          const parsed = JSON.parse(context);
          return parsed.profileImageUrl || '';
        } catch {
          return '';
        }
      }
    }
    return '';
  };

  // Get selected webcam device ID from session storage
  const getSelectedDeviceId = () => {
    if (typeof window !== 'undefined') {
      return sessionStorage.getItem('selectedWebcamDeviceId') || undefined;
    }
    return undefined;
  };

  const handleTermination = () => {
    // Navigate to results page on termination
    router.push('/interview/results');
  };

  return (
    <ProctoringProvider
      profileImageUrl={getProfileImageUrl()}
      selectedDeviceId={getSelectedDeviceId()}
      onTermination={handleTermination}
      showWarnings={true}
    >
      <InterviewSessionContent />
    </ProctoringProvider>
  );
};

export default InterviewSession;