/**
 * Parse PDF file and extract text content
 * This is a client-side implementation using PDF.js
 */

export async function parsePDFFile(file: File): Promise<string> {
  try {
    // Use PDF.js library (loaded via CDN or npm)
    // For now, we'll use a simple text extraction approach
    
    const arrayBuffer = await file.arrayBuffer();
    
    // Try to extract text using a simple approach
    // In production, you'd use pdf-parse or PDF.js
    const text = await extractTextFromPDF(arrayBuffer);
    
    return text;
  } catch (error) {
    console.error('Error parsing PDF:', error);
    throw new Error('Failed to parse PDF file');
  }
}

async function extractTextFromPDF(arrayBuffer: ArrayBuffer): Promise<string> {
  // This is a placeholder - in production use pdf-parse or PDF.js
  // For now, we'll send the file to the backend for parsing
  
  const formData = new FormData();
  const blob = new Blob([arrayBuffer], { type: 'application/pdf' });
  formData.append('file', blob, 'document.pdf');
  
  try {
    const response = await fetch('/api/parse-pdf', {
      method: 'POST',
      body: formData,
    });
    
    if (!response.ok) {
      throw new Error('Failed to parse PDF');
    }
    
    const data = await response.json();
    return data.text || '';
  } catch (error) {
    console.error('Error in PDF extraction:', error);
    return '';
  }
}

/**
 * Format extracted text for better readability
 */
export function formatExtractedText(text: string): string {
  return text
    .replace(/\s+/g, ' ') // Replace multiple spaces with single space
    .replace(/\n\s*\n/g, '\n') // Remove empty lines
    .trim();
}
