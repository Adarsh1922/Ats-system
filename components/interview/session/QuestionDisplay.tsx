'use client';
import React, { useState, useEffect } from 'react';
import { Question, QuestionState } from '@/types/interview';
import { CodeEditor } from './CodeEditor';
import { VoiceToText } from './VoiceToText';

interface QuestionDisplayProps {
  question: Question;
  answer: string;
  onAnswerChange: (questionId: string, answer: string) => void;
  questionState: QuestionState;
}

export const QuestionDisplay: React.FC<QuestionDisplayProps> = ({
  question,
  answer,
  onAnswerChange,
  questionState,
}) => {
  if (!question) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-gray-500">Loading question...</p>
      </div>
    );
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return 'bg-green-100 text-green-700 border-green-300';
      case 'medium':
        return 'bg-yellow-100 text-yellow-700 border-yellow-300';
      case 'hard':
        return 'bg-red-100 text-red-700 border-red-300';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-300';
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Question Card */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
        {/* Question Header */}
        <div className="bg-gradient-to-r from-blue-500 to-cyan-500 p-6 text-white">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                <span className="text-2xl font-bold">{question.questionNumber}</span>
              </div>
              <div>
                <h2 className="text-sm font-medium opacity-90">Question {question.questionNumber}</h2>
                <p className="text-xs opacity-75">{question.category}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold border ${getDifficultyColor(
                  question.difficulty
                )} bg-white`}
              >
                {question.difficulty.toUpperCase()}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white bg-opacity-20 border border-white border-opacity-30">
                {question.points} pts
              </span>
            </div>
          </div>
        </div>

        {/* Question Content */}
        <div className="p-8">
          <div className="mb-8">
            <p className="text-xl text-gray-800 leading-relaxed font-medium">
              {question.question}
            </p>
          </div>

          {/* Answer Area */}
          <div className="space-y-4">
            {question.type === 'multiple-choice' && question.options && (
              <div className="space-y-3">
                {question.options.map((option, index) => (
                  <label
                    key={index}
                    className={`flex items-center p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      answer === option
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name={`question-${question.id}`}
                      value={option}
                      checked={answer === option}
                      onChange={(e) => onAnswerChange(question.id, e.target.value)}
                      className="w-5 h-5 text-blue-500 focus:ring-2 focus:ring-blue-500"
                    />
                    <span className="ml-4 text-gray-700 font-medium">{option}</span>
                  </label>
                ))}
              </div>
            )}

            {question.type === 'coding' && (
              <CodeEditor
                value={answer}
                onChange={(value: string) => onAnswerChange(question.id, value)}
                language="javascript"
              />
            )}

            {question.type === 'text' && (
              <VoiceToText
                value={answer}
                onChange={(value: string) => onAnswerChange(question.id, value)}
              />
            )}
          </div>

          {/* Answer Status */}
          {answer && (
            <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-xl flex items-center gap-2">
              <span className="text-green-600 text-xl">✓</span>
              <span className="text-green-700 font-medium">Answer saved</span>
            </div>
          )}
        </div>
      </div>

      {/* Additional Info */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-200 text-center">
          <p className="text-sm text-gray-600 mb-1">Question Type</p>
          <p className="text-lg font-semibold text-gray-800 capitalize">
            {question.type.replace('-', ' ')}
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-200 text-center">
          <p className="text-sm text-gray-600 mb-1">Status</p>
          <p className="text-lg font-semibold text-gray-800 capitalize">
            {questionState?.status === 'answered' ? (
              <span className="text-green-600">✓ Answered</span>
            ) : questionState?.status === 'visited' ? (
              <span className="text-yellow-600">⚠ Not Answered</span>
            ) : (
              <span className="text-gray-500">Not Visited</span>
            )}
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-200 text-center">
          <p className="text-sm text-gray-600 mb-1">Marked for Review</p>
          <p className="text-lg font-semibold text-gray-800">
            {questionState?.flagged ? (
              <span className="text-orange-600">🚩 Yes</span>
            ) : (
              <span className="text-gray-500">No</span>
            )}
          </p>
        </div>
      </div>
    </div>
  );
};
