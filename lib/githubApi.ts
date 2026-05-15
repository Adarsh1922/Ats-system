import {
  GitHubRepository,
  GitHubContentsResponse,
  Repository,
  FileTreeNode,
  GitHubAPIError,
  RateLimitError,
} from '@/types/github';

const GITHUB_API_BASE = 'https://api.github.com';
const MAX_RETRIES = 4;
const INITIAL_RETRY_DELAY = 1000; // 1 second

/**
 * Fetch all public repositories for a GitHub user
 */
export async function fetchRepositories(username: string): Promise<Repository[]> {
  const url = `${GITHUB_API_BASE}/users/${username}/repos?per_page=100&sort=updated`;
  
  try {
    const response = await fetchWithRetry(url);
    
    if (!response.ok) {
      await handleAPIError(response);
    }
    
    const data: GitHubRepository[] = await response.json();
    
    // Transform to our Repository interface
    return data.map(repo => ({
      id: repo.id,
      name: repo.name,
      full_name: repo.full_name,
      description: repo.description || '',
      language: repo.language || 'Unknown',
      default_branch: repo.default_branch,
    }));
  } catch (error) {
    throw error;
  }
}

/**
 * Fetch file tree for a repository path
 */
export async function fetchFileTree(
  username: string,
  repo: string,
  path: string = ''
): Promise<FileTreeNode[]> {
  const encodedPath = path ? encodeURIComponent(path) : '';
  const url = `${GITHUB_API_BASE}/repos/${username}/${repo}/contents/${encodedPath}`;
  
  try {
    const response = await fetchWithRetry(url);
    
    if (!response.ok) {
      await handleAPIError(response);
    }
    
    const data: GitHubContentsResponse[] = await response.json();
    
    // Transform to FileTreeNode interface
    return data.map(item => ({
      name: item.name,
      path: item.path,
      type: item.type,
      sha: item.sha,
      size: item.size,
      children: undefined,
      isExpanded: false,
      isLoading: false,
    }));
  } catch (error) {
    throw error;
  }
}

/**
 * Fetch raw content of a file
 */
export async function fetchFileContent(
  username: string,
  repo: string,
  path: string
): Promise<string> {
  const encodedPath = encodePathSegments(path);
  const url = `${GITHUB_API_BASE}/repos/${username}/${repo}/contents/${encodedPath}`;
  
  try {
    const response = await fetchWithRetry(url);
    
    if (!response.ok) {
      await handleAPIError(response);
    }
    
    const data: GitHubContentsResponse = await response.json();
    
    // Check if file is binary
    const fileName = data.name.toLowerCase();
    if (isBinaryFile(fileName)) {
      throw new Error('Binary files are not supported');
    }
    
    let content = '';
    
    // If download_url is available, fetch raw content
    if (data.download_url) {
      const contentResponse = await fetch(data.download_url);
      if (!contentResponse.ok) {
        throw new Error('Failed to fetch file content from download URL');
      }
      content = await contentResponse.text();
    } 
    // Handle base64 encoded content
    else if (data.content && data.encoding === 'base64') {
      try {
        const decoded = atob(data.content.replace(/\n/g, ''));
        content = decoded;
      } catch {
        throw new Error('Failed to decode base64 content');
      }
    } else {
      throw new Error('Unable to fetch file content');
    }
    
    // Clean and normalize the content
    content = cleanFileContent(content);
    
    return content;
  } catch (error) {
    throw error;
  }
}

/**
 * Clean and normalize file content
 */
function cleanFileContent(content: string): string {
  // Remove null bytes and other control characters except newlines and tabs
  content = content.replace(/[\x00-\x08\x0B-\x0C\x0E-\x1F\x7F]/g, '');
  
  // Handle UTF-16 encoded files (common in Windows)
  // Check for BOM and null bytes pattern
  if (content.includes('\u0000')) {
    // Remove null bytes (UTF-16 to UTF-8 conversion artifact)
    content = content.replace(/\u0000/g, '');
  }
  
  // Remove BOM if present
  if (content.charCodeAt(0) === 0xFEFF) {
    content = content.substring(1);
  }
  
  // Normalize line endings to \n
  content = content.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  
  // Remove excessive blank lines (more than 2 consecutive)
  content = content.replace(/\n{3,}/g, '\n\n');
  
  // Trim trailing whitespace from each line
  content = content.split('\n').map(line => line.trimEnd()).join('\n');
  
  return content.trim();
}

/**
 * Extract first 250 lines from file content
 */
export function extractFirst250Lines(content: string): string {
  const lines = content.split('\n');
  const extracted = lines.slice(0, 250);
  return extracted.join('\n');
}

/**
 * Check if a file is likely binary based on extension
 */
export function isBinaryFile(filename: string): boolean {
  const binaryExtensions = [
    '.png', '.jpg', '.jpeg', '.gif', '.bmp', '.ico', '.svg',
    '.pdf', '.zip', '.tar', '.gz', '.rar', '.7z',
    '.exe', '.dll', '.so', '.dylib',
    '.mp3', '.mp4', '.avi', '.mov', '.wmv',
    '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx',
    '.woff', '.woff2', '.ttf', '.eot',
  ];
  
  const ext = filename.toLowerCase().substring(filename.lastIndexOf('.'));
  return binaryExtensions.includes(ext);
}

/**
 * Encode file path segments for URL
 */
export function encodePathSegments(path: string): string {
  return path.split('/').map(segment => encodeURIComponent(segment)).join('/');
}

/**
 * Fetch with retry logic and exponential backoff
 */
async function fetchWithRetry(
  url: string,
  retries: number = MAX_RETRIES
): Promise<Response> {
  let lastError: Error | null = null;
  
  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      const response = await fetch(url);
      
      // If successful or client error (4xx), return immediately
      if (response.ok || (response.status >= 400 && response.status < 500)) {
        return response;
      }
      
      // For server errors (5xx), retry
      if (response.status >= 500) {
        lastError = new Error(`Server error: ${response.status}`);
        
        // Wait before retrying with exponential backoff
        if (attempt < retries - 1) {
          const delay = INITIAL_RETRY_DELAY * Math.pow(2, attempt);
          await sleep(delay);
          continue;
        }
      }
      
      return response;
    } catch (error) {
      lastError = error as Error;
      
      // Network error - retry with exponential backoff
      if (attempt < retries - 1) {
        const delay = INITIAL_RETRY_DELAY * Math.pow(2, attempt);
        await sleep(delay);
        continue;
      }
    }
  }
  
  throw lastError || new Error('Failed to fetch after retries');
}

/**
 * Handle GitHub API errors
 */
async function handleAPIError(response: Response): Promise<never> {
  const status = response.status;
  
  // Rate limit error
  if (status === 403) {
    const rateLimitRemaining = response.headers.get('X-RateLimit-Remaining');
    const rateLimitReset = response.headers.get('X-RateLimit-Reset');
    
    if (rateLimitRemaining === '0' && rateLimitReset) {
      const resetTime = parseInt(rateLimitReset) * 1000;
      const error: RateLimitError = {
        message: 'GitHub API rate limit exceeded',
        status: 403,
        resetTime,
      };
      throw error;
    }
  }
  
  // Not found
  if (status === 404) {
    throw new Error('Resource not found. Please check the username or repository name.');
  }
  
  // Unauthorized
  if (status === 401) {
    throw new Error('Authentication required. This resource may be private.');
  }
  
  // Try to get error message from response
  try {
    const errorData: GitHubAPIError = await response.json();
    throw new Error(errorData.message || `GitHub API error: ${status}`);
  } catch {
    throw new Error(`GitHub API error: ${status}`);
  }
}

/**
 * Sleep utility for retry delays
 */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Get time until rate limit reset in human-readable format
 */
export function getTimeUntilReset(resetTime: number): string {
  const now = Date.now();
  const diff = resetTime - now;
  
  if (diff <= 0) return 'now';
  
  const minutes = Math.floor(diff / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);
  
  if (minutes > 0) {
    return `${minutes} minute${minutes > 1 ? 's' : ''} ${seconds} second${seconds !== 1 ? 's' : ''}`;
  }
  
  return `${seconds} second${seconds !== 1 ? 's' : ''}`;
}
