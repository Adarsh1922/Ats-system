'use client';
import React from 'react';
import { Question, QuestionState } from '@/types/interview';

interface QuestionNavigatorProps {
  questions: Question[];
  currentIndex: number;
  questionStates: Record<string, QuestionState>;
  onNavigate: (index: number) => void;
  answeredCount: number;
  flaggedCount: number;
}

export const QuestionNavigator: React.FC<QuestionNavigatorProps> = ({
  questions,
  currentIndex,
  questionStates,
  onNavigate,
  answeredCount,
  flaggedCount,
}) => {
  const getQuestionButtonClass = (question: Question, index: number) => {
    const state = questionStates[question.id];
    const isActive = index === currentIndex;

    let bgColor = 'bg-gray-100 hover:bg-gray-200';
    let textColor = 'text-gray-700';
    let borderColor = 'border-gray-300';

    if (state?.status === 'answered') {
      bgColor = 'bg-green-100 hover:bg-green-200';
      textColor = 'text-green-700';
      borderColor = 'border-green-400';
    } else if (state?.status === 'visited') {
      bgColor = 'bg-yellow-100 hover:bg-yellow-200';
      textColor = 'text-yellow-700';
      borderColor = 'border-yellow-400';
    }

    if (isActive) {
      bgColor = 'bg-blue-500';
      textColor = 'text-white';
      borderColor = 'border-blue-600';
    }

    return `${bgColor} ${textColor} ${borderColor}`;
  };

  return (
    <div className="w-80 bg-white border-r border-gray-200 flex flex-col overflow-hidden">
      {/* Navigator Header */}
      <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-cyan-50">
        <h2 className="text-lg font-bold text-gray-800 mb-3">Question Palette</h2>
        
        {/* Statistics */}
        <div className="grid grid-cols-3 gap-2 text-xs">
          <div className="bg-white p-2 rounded-lg text-center border border-gray-200">
            <p className="text-gray-600">Total</p>
            <p className="text-lg font-bold text-gray-800">{questions.length}</p>
          </div>
          <div className="bg-green-50 p-2 rounded-lg text-center border border-green-200">
            <p className="text-green-600">Answered</p>
            <p className="text-lg font-bold text-green-700">{answeredCount}</p>
          </div>
          <div className="bg-orange-50 p-2 rounded-lg text-center border border-orange-200">
            <p className="text-orange-600">Flagged</p>
            <p className="text-lg font-bold text-orange-700">{flaggedCount}</p>
          </div>
        </div>
      </div>

      {/* Question Grid */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="grid grid-cols-5 gap-2">
          {questions.map((question, index) => {
            const state = questionStates[question.id];
            return (
              <button
                key={question.id}
                onClick={() => onNavigate(index)}
                className={`relative aspect-square rounded-lg border-2 transition-all font-semibold text-sm flex items-center justify-center ${getQuestionButtonClass(
                  question,
                  index
                )}`}
              >
                {question.questionNumber}
                {state?.flagged && (
                  <span className="absolute -top-1 -right-1 text-xs">🚩</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="p-4 border-t border-gray-200 bg-gray-50">
        <p className="text-xs font-semibold text-gray-700 mb-2">Legend:</p>
        <div className="space-y-2 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-green-100 border-2 border-green-400 rounded"></div>
            <span className="text-gray-600">Answered</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-yellow-100 border-2 border-yellow-400 rounded"></div>
            <span className="text-gray-600">Not Answered</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-gray-100 border-2 border-gray-300 rounded"></div>
            <span className="text-gray-600">Not Visited</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-blue-500 border-2 border-blue-600 rounded"></div>
            <span className="text-gray-600">Current</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg">🚩</span>
            <span className="text-gray-600">Marked for Review</span>
          </div>
        </div>
      </div>
    </div>
  );
};
