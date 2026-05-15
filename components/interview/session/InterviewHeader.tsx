'use client';
import React from 'react';

interface InterviewHeaderProps {
  timeRemaining: number;
  totalQuestions: number;
  answeredCount: number;
  onSubmit: () => void;
}

export const InterviewHeader: React.FC<InterviewHeaderProps> = ({
  timeRemaining,
  totalQuestions,
  answeredCount,
  onSubmit,
}) => {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getTimeColor = () => {
    if (timeRemaining > 600) return 'text-green-600'; // > 10 mins
    if (timeRemaining > 300) return 'text-yellow-600'; // > 5 mins
    return 'text-red-600 animate-pulse'; // < 5 mins
  };

  const progress = (answeredCount / totalQuestions) * 100;

  return (
    <div className="bg-white border-b border-gray-200 shadow-sm">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Left: Logo/Title */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">AI</span>
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-800">Technical Interview</h1>
                <p className="text-xs text-gray-500">Stay focused and do your best!</p>
              </div>
            </div>
          </div>

          {/* Center: Progress */}
          <div className="hidden md:flex items-center gap-4">
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-1">Progress</p>
              <div className="flex items-center gap-2">
                <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <span className="text-sm font-semibold text-gray-700">
                  {answeredCount}/{totalQuestions}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Timer and Submit */}
          <div className="flex items-center gap-4">
            <div className="text-center">
              <p className="text-xs text-gray-600 mb-1">Time Remaining</p>
              <div className="flex items-center gap-2 bg-gray-50 px-4 py-2 rounded-lg border border-gray-200">
                <span className="text-2xl">⏱️</span>
                <span className={`text-2xl font-mono font-bold ${getTimeColor()}`}>
                  {formatTime(timeRemaining)}
                </span>
              </div>
            </div>

            <button
              onClick={onSubmit}
              className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg hover:from-green-600 hover:to-emerald-600 transition-all shadow-md hover:shadow-lg font-semibold"
            >
              Submit Interview
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
