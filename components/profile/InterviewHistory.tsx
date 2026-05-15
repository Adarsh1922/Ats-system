'use client';
import React, { useEffect, useState } from 'react';
import { useCurrentUser } from '@/hooks/useCurrentUser';

interface InterviewScore {
  _id: string;
  submissionId: string;
  totalScore: number;
  maxScore: number;
  percentage: number;
  scoredAt: string;
  questionScores: Array<{
    questionNumber: number;
    questionType: string;
    score: number;
    maxScore: number;
  }>;
  overallFeedback: string;
}

interface InterviewSubmission {
  _id: string;
  userId: string;
  candidateEmail: string;
  candidateName: string;
  submittedAt: string;
  totalQuestions: number;
  answeredQuestions: number;
  summary: {
    completionRate: number;
    totalPoints: number;
  };
}

export const InterviewHistory = () => {
  const { user, loading: userLoading } = useCurrentUser();
  const [scores, setScores] = useState<InterviewScore[]>([]);
  const [submissions, setSubmissions] = useState<InterviewSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedScore, setSelectedScore] = useState<InterviewScore | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasFetched, setHasFetched] = useState(false);

  useEffect(() => {
    // Prevent multiple fetches - only fetch once when user is available
    if (hasFetched || userLoading || !user?.id) {
      if (!userLoading && !user?.id) {
        setLoading(false);
      }
      return;
    }

    const loadData = async () => {
      try {
        console.log('InterviewHistory: Loading data for user:', user.id);
        
        // Fetch interview submissions from main API
        try {
          const submissionsResponse = await fetch('/api/interview/submit');
          if (submissionsResponse.ok) {
            const submissionsData = await submissionsResponse.json();
            console.log('InterviewHistory: Received submissions:', submissionsData.count || 0);
            if (submissionsData.success && submissionsData.submissions) {
              setSubmissions(submissionsData.submissions);
            }
          }
        } catch (err) {
          console.warn('InterviewHistory: Could not fetch submissions:', err);
        }
        
        // Fetch scores from scoring service
        try {
          const scoresResponse = await fetch(`http://localhost:8001/scores/user/${user.id}`);
          if (scoresResponse.ok) {
            const scoresData = await scoresResponse.json();
            console.log('InterviewHistory: Received scores:', scoresData.scores?.length || 0);
            if (scoresData.success && scoresData.scores) {
              setScores(scoresData.scores);
            }
          }
        } catch (err) {
          console.warn('InterviewHistory: Could not fetch scores:', err);
        }
      } catch (error) {
        console.error('InterviewHistory: Error fetching data:', error);
        setError(error instanceof Error ? error.message : 'Failed to load interview history');
      } finally {
        setLoading(false);
        setHasFetched(true);
      }
    };

    loadData();
  }, [user?.id, userLoading, hasFetched]);

  const getGradeColor = (percentage: number) => {
    if (percentage >= 90) return 'text-green-600 bg-green-50 border-green-200';
    if (percentage >= 75) return 'text-blue-600 bg-blue-50 border-blue-200';
    if (percentage >= 60) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    if (percentage >= 40) return 'text-orange-600 bg-orange-50 border-orange-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  const getGradeLabel = (percentage: number) => {
    if (percentage >= 90) return 'Excellent';
    if (percentage >= 75) return 'Good';
    if (percentage >= 60) return 'Average';
    if (percentage >= 40) return 'Below Average';
    return 'Needs Improvement';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const viewDetails = (score: InterviewScore) => {
    setSelectedScore(score);
    setShowDetails(true);
  };

  if (loading || userLoading) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-200">
        <div className="flex flex-col items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
          <p className="text-gray-600">Loading interview history...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-200">
        <div className="text-center py-12">
          <div className="text-6xl mb-4">⚠️</div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">Error Loading Scores</h3>
          <p className="text-gray-500 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-blue-500 text-white font-semibold rounded-lg hover:bg-blue-600 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-200">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">Interview History</h2>
          <p className="text-gray-600 mt-1">View your past interview performances</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 rounded-lg border border-blue-200">
          <span className="text-2xl">📊</span>
          <span className="text-sm font-semibold text-blue-700">
            {scores.length} Interview{scores.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {scores.length === 0 && submissions.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">📝</div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">No Interviews Yet</h3>
          <p className="text-gray-500 mb-6">Take your first interview to see your scores here</p>
          <a
            href="/interview"
            className="inline-block px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold rounded-lg hover:from-blue-600 hover:to-cyan-600 transition-all shadow-md"
          >
            Start Interview
          </a>
        </div>
      ) : submissions.length > 0 && scores.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">⏳</div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">Interviews Being Scored</h3>
          <p className="text-gray-500 mb-6">
            You have {submissions.length} interview{submissions.length !== 1 ? 's' : ''} submitted. 
            Scores will appear here once they are processed.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="inline-block px-6 py-3 bg-blue-500 text-white font-semibold rounded-lg hover:bg-blue-600 transition-colors shadow-md"
          >
            Refresh
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {scores.map((score, index) => (
            <div
              key={score._id || index}
              className="border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all duration-200 bg-gradient-to-r from-gray-50 to-white"
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-4 mb-3">
                    <span className="text-2xl">🎯</span>
                    <div>
                      <h3 className="text-lg font-bold text-gray-800">
                        Interview #{scores.length - index}
                      </h3>
                      <p className="text-sm text-gray-500">
                        {formatDate(score.scoredAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-6 mt-4">
                    {/* Score */}
                    <div className="flex items-center gap-2">
                      <span className="text-3xl font-bold text-gray-800">
                        {score.totalScore.toFixed(1)}
                      </span>
                      <span className="text-gray-500">/ {score.maxScore}</span>
                    </div>

                    {/* Percentage */}
                    <div className={`px-4 py-2 rounded-lg border-2 font-semibold ${getGradeColor(score.percentage)}`}>
                      {score.percentage.toFixed(1)}% - {getGradeLabel(score.percentage)}
                    </div>

                    {/* Question Breakdown */}
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <span>📝 {score.questionScores.length} Questions</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => viewDetails(score)}
                  className="px-6 py-3 bg-blue-500 text-white font-semibold rounded-lg hover:bg-blue-600 transition-colors shadow-md"
                >
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Details Modal */}
      {showDetails && selectedScore && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="sticky top-0 bg-gradient-to-r from-blue-500 to-cyan-500 text-white p-6 rounded-t-2xl">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold">Interview Details</h2>
                  <p className="text-blue-100 mt-1">{formatDate(selectedScore.scoredAt)}</p>
                </div>
                <button
                  onClick={() => setShowDetails(false)}
                  className="text-white hover:bg-white hover:bg-opacity-20 rounded-lg p-2 transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="p-6">
              {/* Overall Score */}
              <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl p-6 mb-6 border border-blue-200">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-700 mb-2">Overall Score</h3>
                    <div className="flex items-center gap-4">
                      <span className="text-4xl font-bold text-gray-800">
                        {selectedScore.totalScore.toFixed(1)}
                      </span>
                      <span className="text-gray-500">/ {selectedScore.maxScore}</span>
                    </div>
                  </div>
                  <div className={`px-6 py-3 rounded-xl border-2 font-bold text-lg ${getGradeColor(selectedScore.percentage)}`}>
                    {selectedScore.percentage.toFixed(1)}%
                  </div>
                </div>
              </div>

              {/* Overall Feedback */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 mb-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <span>💡</span> Overall Feedback
                </h3>
                <p className="text-gray-700 whitespace-pre-line">{selectedScore.overallFeedback}</p>
              </div>

              {/* Question Scores */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Question Breakdown</h3>
                <div className="space-y-3">
                  {selectedScore.questionScores.map((q, idx) => (
                    <div
                      key={idx}
                      className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">
                            {q.questionType === 'mcq' || q.questionType === 'multiple-choice' ? '📝' : 
                             q.questionType === 'coding' ? '💻' : '📖'}
                          </span>
                          <div>
                            <p className="font-semibold text-gray-800">
                              Question {q.questionNumber}
                            </p>
                            <p className="text-sm text-gray-500 capitalize">
                              {q.questionType === 'multiple-choice' ? 'MCQ' : q.questionType}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-2xl font-bold text-gray-800">
                            {q.score.toFixed(1)}
                          </span>
                          <span className="text-gray-500">/ {q.maxScore}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="sticky bottom-0 bg-gray-50 p-6 rounded-b-2xl border-t border-gray-200">
              <button
                onClick={() => setShowDetails(false)}
                className="w-full px-6 py-3 bg-gray-800 text-white font-semibold rounded-lg hover:bg-gray-900 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
