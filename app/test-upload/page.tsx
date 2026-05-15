'use client';

import { useFileUpload } from '@/app/hooks/useFileUpload';
import { useState } from 'react';
import { useSession } from 'next-auth/react';

export default function TestUploadPage() {
  const { data: session } = useSession();
  const { upload, progress, error, isUploading, reset } = useFileUpload();
  const [result, setResult] = useState<any>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      reset();
      setResult(null);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    try {
      const uploadResult = await upload(selectedFile, 'images');
      setResult(uploadResult);
      console.log('Upload successful:', uploadResult);
    } catch (err) {
      console.error('Upload failed:', err);
    }
  };

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Please sign in to test uploads</h1>
          <p className="text-gray-600">You need to be authenticated to upload files</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-md p-8">
        <h1 className="text-3xl font-bold mb-2">Supabase Storage Test</h1>
        <p className="text-gray-600 mb-6">
          Test file upload to Supabase Storage
        </p>

        <div className="mb-6">
          <p className="text-sm text-gray-500 mb-2">
            Logged in as: <span className="font-medium">{session.user?.email}</span>
          </p>
          <p className="text-sm text-gray-500">
            User ID: <span className="font-mono text-xs">{session.user?.id}</span>
          </p>
        </div>

        <div className="space-y-4">
          {/* File Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select an image file
            </label>
            <input
              type="file"
              onChange={handleFileSelect}
              accept="image/*"
              disabled={isUploading}
              className="block w-full text-sm text-gray-500
                file:mr-4 file:py-2 file:px-4
                file:rounded-md file:border-0
                file:text-sm file:font-semibold
                file:bg-blue-50 file:text-blue-700
                hover:file:bg-blue-100
                disabled:opacity-50 disabled:cursor-not-allowed"
            />
            {selectedFile && (
              <p className="mt-2 text-sm text-gray-600">
                Selected: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(2)} KB)
              </p>
            )}
          </div>

          {/* Upload Button */}
          <button
            onClick={handleUpload}
            disabled={!selectedFile || isUploading}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md
              hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed
              transition-colors font-medium"
          >
            {isUploading ? 'Uploading...' : 'Upload File'}
          </button>

          {/* Progress Bar */}
          {isUploading && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Uploading...</span>
                <span>{progress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-blue-600 h-full transition-all duration-300 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {/* Error Display */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-md p-4">
              <p className="text-red-800 font-medium">Upload Failed</p>
              <p className="text-red-600 text-sm mt-1">{error.message}</p>
              <p className="text-red-500 text-xs mt-1">Code: {error.code}</p>
            </div>
          )}

          {/* Success Display */}
          {result && (
            <div className="bg-green-50 border border-green-200 rounded-md p-4 space-y-3">
              <p className="text-green-800 font-medium">✓ Upload Successful!</p>
              
              <div className="space-y-2 text-sm">
                <div>
                  <p className="text-gray-600 font-medium">Storage Path:</p>
                  <p className="text-gray-800 font-mono text-xs break-all">{result.path}</p>
                </div>
                
                <div>
                  <p className="text-gray-600 font-medium">Public URL:</p>
                  <a
                    href={result.publicURL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline font-mono text-xs break-all"
                  >
                    {result.publicURL}
                  </a>
                </div>

                <div>
                  <p className="text-gray-600 font-medium">File Info:</p>
                  <p className="text-gray-800 text-xs">
                    Type: {result.metadata.contentType} | 
                    Size: {(result.metadata.size / 1024).toFixed(2)} KB
                  </p>
                </div>
              </div>

              {/* Image Preview */}
              <div className="mt-4">
                <p className="text-gray-600 font-medium mb-2">Preview:</p>
                <img
                  src={result.publicURL}
                  alt="Uploaded file"
                  className="max-w-full h-auto rounded-md border border-gray-200"
                />
              </div>
            </div>
          )}
        </div>

        {/* Instructions */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <h2 className="text-lg font-semibold mb-2">How to use:</h2>
          <ol className="list-decimal list-inside space-y-1 text-sm text-gray-600">
            <li>Select an image file (JPEG, PNG, WebP, or GIF)</li>
            <li>Click "Upload File" to upload to Supabase Storage</li>
            <li>View the uploaded file details and preview</li>
            <li>Check your Supabase Dashboard to see the file in the "user-files" bucket</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
