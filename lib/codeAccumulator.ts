import {
  SelectedFile,
  AccumulatedCode,
  AccumulatedFile,
} from '@/types/github';

/**
 * Accumulate code from multiple selected files into structured format
 * Simplified: Just send array of code lines as strings
 */
export function accumulateCode(selectedFiles: SelectedFile[]): AccumulatedCode {
  const files: AccumulatedFile[] = selectedFiles.map(file => {
    // Split content into lines - simple array of strings
    const lines = file.content.split('\n');
    
    return {
      fileId: file.id,
      repository: file.repository,
      filePath: file.path,
      extension: file.extension,
      lines, // Just array of strings
      metadata: {
        totalLines: lines.length,
        isTruncated: lines.length === 250,
        fetchedAt: new Date(file.timestamp).toISOString(),
      },
    };
  });

  // Calculate summary
  const repoSet = new Set(selectedFiles.map(f => f.repository));
  const uniqueRepos = Array.from(repoSet);
  const totalLines = files.reduce((sum, f) => sum + f.lines.length, 0);

  return {
    files,
    summary: {
      totalFiles: files.length,
      totalLines,
      repositories: uniqueRepos,
    },
  };
}

/**
 * Validate that all files have been successfully processed
 */
export function validateProcessedFiles(selectedFiles: SelectedFile[]): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  selectedFiles.forEach(file => {
    if (!file.content || file.content.trim().length === 0) {
      errors.push(`File ${file.path} has no content`);
    }
    
    if (file.lineCount === 0) {
      errors.push(`File ${file.path} has no lines`);
    }
  });

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Get file extension from filename
 */
export function getFileExtension(filename: string): string {
  const lastDot = filename.lastIndexOf('.');
  if (lastDot === -1 || lastDot === 0) return '';
  return filename.substring(lastDot + 1);
}

/**
 * Generate unique file ID
 */
export function generateFileId(repository: string, path: string): string {
  return `${repository}/${path}`;
}

/**
 * Format accumulated code for interview context
 */
export function formatForInterviewContext(accumulatedCode: AccumulatedCode): string {
  let formatted = `# Interview Code Context\n\n`;
  formatted += `Total Files: ${accumulatedCode.summary.totalFiles}\n`;
  formatted += `Total Lines: ${accumulatedCode.summary.totalLines}\n`;
  formatted += `Repositories: ${accumulatedCode.summary.repositories.join(', ')}\n\n`;
  
  formatted += `---\n\n`;
  
  accumulatedCode.files.forEach((file, index) => {
    formatted += `## File ${index + 1}: ${file.filePath}\n`;
    formatted += `Repository: ${file.repository}\n`;
    formatted += `Extension: ${file.extension}\n`;
    formatted += `Lines: ${file.metadata.totalLines}${file.metadata.isTruncated ? ' (truncated at 250)' : ''}\n\n`;
    formatted += `\`\`\`\n`;
    // Lines is now just an array of strings
    file.lines.forEach((line, idx) => {
      formatted += `${idx + 1}: ${line}\n`;
    });
    formatted += `\`\`\`\n\n`;
  });
  
  return formatted;
}
