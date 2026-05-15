'use client';
import React from 'react';
import { SelectedFile } from '@/types/github';

interface SelectedFilesDisplayProps {
  selectedFiles: SelectedFile[];
  onRemove: (fileId: string) => void;
  maxFiles: number;
}

export const SelectedFilesDisplay: React.FC<SelectedFilesDisplayProps> = ({
  selectedFiles,
  onRemove,
  maxFiles,
}) => {
  return (
    <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-xl p-6 space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-bold">
          Selected Files
        </h3>
        <span className="text-sm bg-white bg-opacity-20 px-3 py-1 rounded-full">
          {selectedFiles.length} of {maxFiles}
        </span>
      </div>

      <div className="space-y-3">
        {selectedFiles.map((file) => (
          <div
            key={file.id}
            className="bg-white text-gray-900 rounded-lg p-4 flex items-start justify-between gap-4 shadow-md hover:shadow-lg transition-shadow"
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-lg">📄</span>
                <p className="font-semibold text-lg truncate">{file.name}</p>
              </div>
              
              <p className="text-sm text-gray-600 truncate mb-2">
                {file.repository}/{file.path}
              </p>
              
              <div className="flex gap-3 text-xs text-gray-500">
                <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded">
                  .{file.extension}
                </span>
                <span className="bg-gray-100 px-2 py-1 rounded">
                  {file.lineCount} lines
                </span>
                <span className="bg-gray-100 px-2 py-1 rounded">
                  {new Date(file.timestamp).toLocaleTimeString()}
                </span>
              </div>
            </div>

            <button
              onClick={() => onRemove(file.id)}
              className="flex-shrink-0 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-md transition-colors font-medium text-sm"
              aria-label={`Remove ${file.name}`}
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      {selectedFiles.length === maxFiles && (
        <p className="text-sm text-yellow-200 bg-yellow-900 bg-opacity-30 p-3 rounded-lg">
          ⚠️ Maximum file limit reached. Remove a file to select another.
        </p>
      )}
    </div>
  );
};
