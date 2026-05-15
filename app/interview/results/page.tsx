'use client';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { mockQuestions } from '@/lib/mockInterviewData';

const InterviewResults = () => {
  const router = useRouter();
  const [results, setResults] = useState<any>(null);

  useEffect(() => {
    const savedResults = sessionStorage.getItem('interviewResults');
    if (savedResults) {
      setResults(JSON.parse(savedResults));
    } else {
      router.push('/interview');
    }
  }, [router]);

  if (!results) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Loading results...</p>
      </div>
    );
  }

  const answeredCount = Object.keys(results.answers).length;
  const totalQuestions = mockQuestions.length;
  const completionRate = Math.round((answeredCount / totalQuestions) * 100);
  const timeSpent = Math.floor(results.timeSpent / 60);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Success Header */}
        <div className="text-center mb-12">
          <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
            <span className="text-5xl text-white">✓</span>
          </div>
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Interview Submitted Successfully!
          </h1>
          <p className="text-gray-600 text-lg">
            Thank you for completing the technical interview
          </p>
        </div>

        {/* Results Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden mb-8">
          <div className="bg-gradient-to-r from-blue-500 to-cyan-500 p-6 text-white">
            <h2 className="text-2xl font-bold">Your Performance Summary</h2>
          </div>

          <div className="p-8">
            {/* Statistics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="text-center p-6 bg-blue-50 rounded-xl border border-blue-200">
                <p className="text-sm text-blue-600 mb-2">Questions Answered</p>
                <p className="text-4xl font-bold text-blue-700">
                  {answeredCount}/{totalQuestions}
                </p>
              </div>

              <div className="text-center p-6 bg-green-50 rounded-xl border border-green-200">
                <p className="text-sm text-green-600 mb-2">Completion Rate</p>
                <p className="text-4xl font-bold text-green-700">{completionRate}%</p>
              </div>

              <div className="text-center p-6 bg-purple-50 rounded-xl border border-purple-200">
                <p className="text-sm text-purple-600 mb-2">Time Spent</p>
                <p className="text-4xl font-bold text-purple-700">{timeSpent} min</p>
              </div>
            </div>

            {/* Question Breakdown */}
            <div className="border-t border-gray-200 pt-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Question Breakdown</h3>
              <div className="space-y-3">
                {mockQuestions.map((question) => {
                  const answered = !!results.answers[question.id];
                  return (
                    <div
                      key={question.id}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold ${
                            answered
                              ? 'bg-green-500 text-white'
                              : 'bg-gray-300 text-gray-600'
                          }`}
                        >
                          {question.questionNumber}
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">
                            {question.question.substring(0, 60)}...
                          </p>
                          <p className="text-sm text-gray-500">{question.category}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {answered ? (
                          <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-semibold">
                            ✓ Answered
                          </span>
                        ) : (
                          <span className="px-3 py-1 bg-gray-200 text-gray-600 rounded-full text-sm font-semibold">
                            Not Answered
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Next Steps */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 mb-8">
          <h3 className="text-xl font-bold text-gray-800 mb-4">What's Next?</h3>
          <div className="space-y-3 text-gray-600">
            <p className="flex items-start gap-2">
              <span className="text-blue-500 mt-1">📧</span>
              <span>
                You will receive an email with detailed feedback within 2-3 business days.
              </span>
            </p>
            <p className="flex items-start gap-2">
              <span className="text-blue-500 mt-1">📊</span>
              <span>
                Our AI system is analyzing your responses and will provide personalized insights.
              </span>
            </p>
            <p className="flex items-start gap-2">
              <span className="text-blue-500 mt-1">🎯</span>
              <span>
                If you advance to the next round, our team will contact you directly.
              </span>
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 justify-center">
          <button
            onClick={() => router.push('/interview')}
            className="px-8 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-semibold"
          >
            Back to Interview Setup
          </button>
          <button
            onClick={() => router.push('/')}
            className="px-8 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg hover:from-blue-600 hover:to-cyan-600 transition-all shadow-md hover:shadow-lg font-semibold"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default InterviewResults;
