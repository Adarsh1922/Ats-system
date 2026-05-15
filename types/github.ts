// GitHub API Response Types
export interface GitHubRepository {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  language: string | null;
  default_branch: string;
  private: boolean;
  html_url: string;
}

export interface GitHubContentsResponse {
  name: string;
  path: string;
  sha: string;
  size: number;
  type: 'file' | 'dir';
  download_url: string | null;
  content?: string; // base64 encoded
  encoding?: string;
  html_url: string;
  git_url: string;
}

// Application Data Models
export interface Repository {
  id: number;
  name: string;
  full_name: string;
  description: string;
  language: string;
  default_branch: string;
}

export interface FileTreeNode {
  name: string;
  path: string;
  type: 'file' | 'dir';
  sha: string;
  size?: number;
  children?: FileTreeNode[];
  isExpanded?: boolean;
  isLoading?: boolean;
}

export interface SelectedFile {
  id: string; // unique identifier: repository/path
  repository: string;
  path: string;
  name: string;
  extension: string;
  content: string; // first 250 lines
  lineCount: number; // actual number of lines (max 250)
  timestamp: number; // when selected
}

export interface FileMetadata {
  totalLines: number;
  isTruncated: boolean;
  fetchedAt: string;
}

export interface AccumulatedFile {
  fileId: string;
  repository: string;
  filePath: string;
  extension: string;
  lines: string[]; // Simple array of code lines
  metadata: FileMetadata;
}

export interface AccumulatedCode {
  files: AccumulatedFile[];
  summary: {
    totalFiles: number;
    totalLines: number;
    repositories: string[];
  };
}

// Component Props Types
export interface FileTreeNavigatorProps {
  username: string;
  repository: string;
  onFileSelect: (file: SelectedFile) => void;
  selectedFiles: SelectedFile[];
  maxSelectionReached: boolean;
}

export interface SelectedFilesDisplayProps {
  selectedFiles: SelectedFile[];
  onRemove: (fileId: string) => void;
  maxFiles: number;
}

export interface UsernameInputProps {
  value: string;
  onChange: (username: string) => void;
  loading: boolean;
  error: string | null;
}

export interface RepositoryListProps {
  repositories: Repository[];
  onSelect: (repository: string) => void;
  selectedRepository: string | null;
  loading: boolean;
  error: string | null;
}

// State Management Types
export interface LoadingState {
  repositories: boolean;
  fileTree: boolean;
  fileContent: Record<string, boolean>;
}

export interface ErrorState {
  repositories: string | null;
  fileTree: string | null;
  fileContent: Record<string, string>;
}

export interface GithubFileSelectorState {
  username: string;
  repositories: Repository[];
  selectedRepository: string | null;
  fileTree: FileTreeNode | null;
  selectedFiles: SelectedFile[];
  accumulatedCode: AccumulatedCode | null;
  loading: LoadingState;
  errors: ErrorState;
}

// Utility Types
export type FileExtension = string;
export type FilePath = string;
export type RepositoryName = string;
export type FileId = string;

// API Error Types
export interface GitHubAPIError {
  message: string;
  documentation_url?: string;
  status?: number;
}

export interface RateLimitError extends GitHubAPIError {
  resetTime: number; // Unix timestamp
}
