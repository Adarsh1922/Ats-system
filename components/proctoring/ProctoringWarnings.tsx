'use client';

import React from 'react';
import { Warning } from '@/app/hooks/useProctoringWebSocket';
import { 
  FaMobileAlt, 
  FaUsers, 
  FaUserSecret, 
  FaArrowsAlt, 
  FaEye, 
  FaUserSlash,
  FaExclamationTriangle,
  FaTimes
} from 'react-icons/fa';

interface ProctoringWarningsProps {
  warnings: Warning[];
  warningCount: number;
  maxWarnings?: number;
  isTerminated: boolean;
  terminationReason: string | null;
  onDismissTermination?: () => void;
}

const WARNING_ICONS: Record<string, React.ReactNode> = {
  phone_detected: <FaMobileAlt className="text-red-500" />,
  multiple_persons: <FaUsers className="text-red-500" />,
  unknown_face: <FaUserSecret className="text-orange-500" />,
  head_turn: <FaArrowsAlt className="text-yellow-500" />,
  gaze_deviation: <FaEye className="text-yellow-500" />,
  absence: <FaUserSlash className="text-red-500" />
};

const WARNING_LABELS: Record<string, string> = {
  phone_detected: 'Phone Detected',
  multiple_persons: 'Multiple People',
  unknown_face: 'Unknown Person',
  head_turn: 'Head Turn',
  gaze_deviation: 'Looking Away',
  absence: 'User Absent'
};

export const ProctoringWarnings: React.FC<ProctoringWarningsProps> = ({
  warnings,
  warningCount,
  maxWarnings = 3,
  isTerminated,
  terminationReason,
  onDismissTermination
}) => {
  // Get recent warnings (last 3)
  const recentWarnings = warnings.slice(-3);

  return (
    <>
      {/* Warning Count Badge */}
      <div className="fixed top-4 right-4 z-50">
        <div className={`
          flex items-center gap-2 px-4 py-2 rounded-full shadow-lg
          ${warningCount === 0 ? 'bg-green-500' : warningCount < maxWarnings ? 'bg-yellow-500' : 'bg-red-500'}
          text-white font-semibold
        `}>
          <FaExclamationTriangle />
          <span>Warnings: {warningCount}/{maxWarnings}</span>
        </div>
      </div>

      {/* Recent Warnings Toast */}
      <div className="fixed top-16 right-4 z-50 space-y-2 max-w-sm">
        {recentWarnings.map((warning, index) => (
          <div
            key={warning.id}
            className={`
              flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg
              bg-white border-l-4
              ${warning.type === 'phone_detected' || warning.type === 'multiple_persons' || warning.type === 'absence' 
                ? 'border-red-500' 
                : 'border-yellow-500'}
              animate-slide-in
            `}
            style={{
              animation: `slideIn 0.3s ease-out ${index * 0.1}s both`
            }}
          >
            <div className="text-xl">
              {WARNING_ICONS[warning.type] || <FaExclamationTriangle className="text-yellow-500" />}
            </div>
            <div className="flex-1">
              <p className="font-semibold text-gray-800">
                {WARNING_LABELS[warning.type] || 'Warning'}
              </p>
              <p className="text-sm text-gray-600">{warning.message}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Termination Overlay */}
      {isTerminated && (
        <div className="fixed inset-0 z-[100] bg-black/80 flex items-center justify-center">
          <div className="bg-white rounded-2xl p-8 max-w-md mx-4 text-center shadow-2xl">
            <div className="w-20 h-20 mx-auto mb-6 bg-red-100 rounded-full flex items-center justify-center">
              <FaTimes className="text-4xl text-red-500" />
            </div>
            
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              Interview Terminated
            </h2>
            
            <p className="text-gray-600 mb-6">
              {terminationReason || 'Your interview has been terminated due to multiple violations.'}
            </p>
            
            <div className="bg-red-50 rounded-lg p-4 mb-6">
              <p className="text-red-700 font-semibold">
                Total Warnings: {warningCount}
              </p>
            </div>
            
            {onDismissTermination && (
              <button
                onClick={onDismissTermination}
                className="bg-gray-800 text-white px-6 py-3 rounded-lg hover:bg-gray-700 transition-colors"
              >
                Return to Home
              </button>
            )}
          </div>
        </div>
      )}

      {/* CSS for animations */}
      <style jsx>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(100%);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
      `}</style>
    </>
  );
};

export default ProctoringWarnings;
