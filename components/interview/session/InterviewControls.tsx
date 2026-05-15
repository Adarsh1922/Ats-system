'use client';
import React from 'react';

interface InterviewControlsProps {
  currentIndex: number;
  totalQuestions: number;
  onPrevious: () => void;
  onNext: () => void;
  onMarkForReview: () => void;
  onClearAnswer: () => void;
  isMarkedForReview: boolean;
  hasAnswer: boolean;
}

export const InterviewControls: React.FC<InterviewControlsProps> = ({
  currentIndex,
  totalQuestions,
  onPrevious,
  onNext,
  onMarkForReview,
  onClearAnswer,
  isMarkedForReview,
  hasAnswer,
}) => {
  return (
    <div className="bg-white border-t border-gray-200 shadow-lg">
      <div className="px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          {/* Left: Previous Button */}
          <button
            onClick={onPrevious}
            disabled={currentIndex === 0}
            className={`px-6 py-3 rounded-lg font-semibold transition-all flex items-center gap-2 ${
              currentIndex === 0
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            <span>←</span>
            <span>Previous</span>
          </button>

          {/* Center: Action Buttons */}
          <div className="flex items-center gap-3">
            <button
              onClick={onMarkForReview}
              className={`px-6 py-3 rounded-lg font-semibold transition-all flex items-center gap-2 ${
                isMarkedForReview
                  ? 'bg-orange-500 text-white hover:bg-orange-600'
                  : 'bg-orange-100 text-orange-700 hover:bg-orange-200 border border-orange-300'
              }`}
            >
              <span>🚩</span>
              <span>{isMarkedForReview ? 'Unmark' : 'Mark for Review'}</span>
            </button>

            <button
              onClick={onClearAnswer}
              disabled={!hasAnswer}
              className={`px-6 py-3 rounded-lg font-semibold transition-all flex items-center gap-2 ${
                !hasAnswer
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-red-100 text-red-700 hover:bg-red-200 border border-red-300'
              }`}
            >
              <span>🗑️</span>
              <span>Clear Answer</span>
            </button>
          </div>

          {/* Right: Next Button */}
          <button
            onClick={onNext}
            disabled={currentIndex === totalQuestions - 1}
            className={`px-6 py-3 rounded-lg font-semibold transition-all flex items-center gap-2 ${
              currentIndex === totalQuestions - 1
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-blue-500 text-white hover:bg-blue-600'
            }`}
          >
            <span>Next</span>
            <span>→</span>
          </button>
        </div>
      </div>
    </div>
  );
};
