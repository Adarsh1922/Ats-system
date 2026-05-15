'use client';
import React, { useState } from 'react';
import {
  Repository,
  SelectedFile,
  FileTreeNode,
} from '@/types/github';
import {
  fetchRepositories,
  fetchFileTree,
  fetchFileContent,
  extractFirst250Lines,
  isBinaryFile,
  getTimeUntilReset,
} from '@/lib/githubApi';
import {
  accumulateCode,
  generateFileId,
  getFileExtension,
} from '@/lib/codeAccumulator';
import { SelectedFilesDisplay } from './SelectedFilesDisplay';
import { FileTreeNavigator } from './FileTreeNavigator';

const MAX_FILES = 5;

export const GithubFileSelector = ({ onCodeAccumulated }: { onCodeAccumulated?: (code: any) => void }) => {
  // State
  const [username, setUsername] = useState('');
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [selectedRepository, setSelectedRepository] = useState<string | null>(null);
  const [fileTree, setFileTree] = useState<FileTreeNode[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<SelectedFile[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Loading states
  const [loadingRepos, setLoadingRepos] = useState(false);
  const [loadingFileTree, setLoadingFileTree] = useState(false);
  const [processingFiles, setProcessingFiles] = useState<Record<string, boolean>>({});
  
  // Error states
  const [errorRepos, setErrorRepos] = useState<string | null>(null);
  const [errorFileTree, setErrorFileTree] = useState<string | null>(null);

  // Load repositories
  const loadRepositories = async () => {
    setLoadingRepos(true);
    setErrorRepos(null);

    try {
      const repos = await fetchRepositories(username);
      setRepositories(repos);
    } catch (error) {
      const err = error as { resetTime?: number; message?: string };
      if (err.resetTime) {
        setErrorRepos(`Rate limit exceeded. Resets in ${getTimeUntilReset(err.resetTime)}`);
      } else {
        setErrorRepos(err.message || 'Failed to fetch repositories');
      }
    } finally {
      setLoadingRepos(false);
    }
  };

  // Load file tree for selected repository
  const loadFileTree = async (repoName: string) => {
    setLoadingFileTree(true);
    setErrorFileTree(null);
    setSelectedRepository(repoName);

    try {
      const tree = await fetchFileTree(username, repoName);
      setFileTree(tree);
    } catch (error) {
      const err = error as { message?: string };
      setErrorFileTree(err.message || 'Failed to fetch file tree');
    } finally {
      setLoadingFileTree(false);
    }
  };

  // Handle file selection
  const handleFileSelect = async (node: FileTreeNode) => {
    // Check if already selected
    const fileId = generateFileId(selectedRepository!, node.path);
    if (selectedFiles.some(f => f.id === fileId)) {
      return; // Duplicate prevention
    }

    // Check max files limit
    if (selectedFiles.length >= MAX_FILES) {
      alert(`Maximum ${MAX_FILES} files can be selected`);
      return;
    }

    // Check if binary
    if (isBinaryFile(node.name)) {
      alert(`Cannot select binary file: ${node.name}`);
      return;
    }

    // Set processing state
    setProcessingFiles(prev => ({ ...prev, [fileId]: true }));

    try {
      // Fetch file content
      const content = await fetchFileContent(username, selectedRepository!, node.path);
      
      // Extract first 250 lines
      const extracted = extractFirst250Lines(content);
      const lines = extracted.split('\n');

      // Create selected file object
      const selectedFile: SelectedFile = {
        id: fileId,
        repository: selectedRepository!,
        path: node.path,
        name: node.name,
        extension: getFileExtension(node.name),
        content: extracted,
        lineCount: lines.length,
        timestamp: Date.now(),
      };

      const newFiles = [...selectedFiles, selectedFile];
      setSelectedFiles(newFiles);
      
      // Notify parent component
      if (onCodeAccumulated) {
        const accumulated = accumulateCode(newFiles);
        onCodeAccumulated(accumulated);
      }
    } catch (error) {
      const err = error as { message?: string };
      alert(`Failed to fetch file content: ${err.message || 'Unknown error'}`);
    } finally {
      setProcessingFiles(prev => {
        const next = { ...prev };
        delete next[fileId];
        return next;
      });
    }
  };

  // Remove file from selection
  const handleRemoveFile = (fileId: string) => {
    setSelectedFiles(prev => prev.filter(f => f.id !== fileId));
  };

  // Filter repositories by search query
  const filteredRepos = repositories.filter(repo =>
    repo.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    repo.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-6xl w-full mx-auto p-6 sm:p-8 mt-20 mb-12">
      {/* Header Section */}
      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-blue-600 to-cyan-400 bg-clip-text text-transparent mb-4">
          3. Select Your Project Files
        </h1>
        <p className="text-gray-600 text-base sm:text-lg">
          Browse your GitHub repositories and select up to {MAX_FILES} files to showcase your work.
        </p>
      </div>

      {/* Main Container */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
        {/* Selected Files Display */}
        {selectedFiles.length > 0 && (
          <div className="bg-gradient-to-r from-blue-50 to-cyan-50 p-6 border-b border-gray-200">
            <SelectedFilesDisplay
              selectedFiles={selectedFiles}
              onRemove={handleRemoveFile}
              maxFiles={MAX_FILES}
            />
          </div>
        )}

        {/* GitHub Username Input */}
        <div className="p-6 border-b border-gray-200">
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            GitHub Username
          </label>
          <div className="flex gap-3">
            <div className="flex-1 flex items-center bg-gray-50 border border-gray-300 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500 transition-all">
              <span className="px-4 text-gray-500 text-sm font-medium">github.com/</span>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="username"
                className="flex-1 p-3 bg-transparent outline-none text-gray-900"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && username) {
                    loadRepositories();
                  }
                }}
              />
            </div>
            <button
              onClick={loadRepositories}
              disabled={!username || loadingRepos}
              className={`px-6 py-3 rounded-lg font-semibold transition-all shadow-md ${
                !username || loadingRepos
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white hover:from-blue-700 hover:to-cyan-600 hover:shadow-lg'
              }`}
            >
              {loadingRepos ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Loading
                </span>
              ) : (
                'Fetch Repos'
              )}
            </button>
          </div>
          {loadingRepos && (
            <p className="text-sm text-blue-600 mt-2 flex items-center gap-2">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Loading repositories...
            </p>
          )}
          {errorRepos && (
            <p className="text-sm text-red-600 mt-2 flex items-center gap-2">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              {errorRepos}
            </p>
          )}
        </div>

        {/* Repository List */}
        {repositories.length > 0 && (
          <div className="p-6 border-b border-gray-200">
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Select Repository
            </label>
            
            {/* Search */}
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search repositories..."
              className="w-full p-3 mb-4 bg-gray-50 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />

            {/* Repository Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-80 overflow-y-auto pr-2 custom-scrollbar">
              {filteredRepos.map(repo => (
                <button
                  key={repo.id}
                  onClick={() => loadFileTree(repo.name)}
                  className={`p-4 rounded-lg text-left transition-all border-2 ${
                    selectedRepository === repo.name
                      ? 'bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-500 shadow-md'
                      : 'bg-gray-50 border-gray-200 hover:border-blue-300 hover:shadow-sm'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className={`font-semibold text-base ${
                      selectedRepository === repo.name ? 'text-blue-700' : 'text-gray-900'
                    }`}>
                      {repo.name}
                    </p>
                    {selectedRepository === repo.name && (
                      <svg className="w-5 h-5 text-blue-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    )}
                  </div>
                  {repo.description && (
                    <p className="text-xs text-gray-600 mt-2 line-clamp-2">{repo.description}</p>
                  )}
                  {repo.language && (
                    <span className="text-xs mt-3 inline-block px-3 py-1 rounded-full bg-blue-100 text-blue-700 font-medium">
                      {repo.language}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* File Tree Navigator */}
        {selectedRepository && (
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                Browse Files in <span className="text-blue-600">{selectedRepository}</span>
              </h3>
              <span className="text-sm text-gray-500">
                {selectedFiles.length}/{MAX_FILES} selected
              </span>
            </div>
            
            {loadingFileTree && (
              <div className="flex items-center justify-center py-12">
                <div className="text-center">
                  <svg className="animate-spin h-8 w-8 text-blue-600 mx-auto mb-2" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <p className="text-gray-600">Loading file tree...</p>
                </div>
              </div>
            )}
            
            {errorFileTree && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
                <svg className="w-5 h-5 text-red-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <p className="text-red-700">{errorFileTree}</p>
              </div>
            )}
            
            {fileTree.length > 0 && (
              <div className="bg-gray-50 rounded-lg border border-gray-200 p-4 max-h-96 overflow-y-auto custom-scrollbar">
                <FileTreeNavigator
                  username={username}
                  repository={selectedRepository}
                  fileTree={fileTree}
                  onFileSelect={handleFileSelect}
                  selectedFiles={selectedFiles}
                  processingFiles={processingFiles}
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Success Message */}
      {selectedFiles.length > 0 && (
        <div className="mt-6 bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3">
          <svg className="w-6 h-6 text-green-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          <div>
            <p className="text-green-800 font-semibold">
              {selectedFiles.length} file{selectedFiles.length > 1 ? 's' : ''} selected successfully!
            </p>
            <p className="text-green-700 text-sm">
              Your code will be analyzed to generate personalized interview questions.
            </p>
          </div>
        </div>
      )}

      {/* Custom Scrollbar Styles */}
      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
      `}</style>
    </div>
  );
};
