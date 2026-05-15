import { NextApiRequest, NextApiResponse } from 'next';
import { IncomingForm, File } from 'formidable';
import fs from 'fs';
import pdf from 'pdf-parse';

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const form = new IncomingForm({
      maxFileSize: 10 * 1024 * 1024, // 10MB
    });

    const [, files] = await new Promise<[any, any]>((resolve, reject) => {
      form.parse(req, (err, fields, files) => {
        if (err) reject(err);
        resolve([fields, files]);
      });
    });

    const file = files.file as File | File[];
    const uploadedFile = Array.isArray(file) ? file[0] : file;

    if (!uploadedFile) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Validate file type
    if (!uploadedFile.originalFilename?.toLowerCase().endsWith('.pdf')) {
      fs.unlinkSync(uploadedFile.filepath);
      return res.status(400).json({ error: 'Only PDF files are allowed' });
    }

    // Read file content
    const fileBuffer = fs.readFileSync(uploadedFile.filepath);
    
    // Extract text using pdf-parse
    const text = await extractTextFromPDF(fileBuffer);

    // Clean up temp file
    fs.unlinkSync(uploadedFile.filepath);

    res.status(200).json({ 
      text,
      success: true,
      pages: text.split('\n\n').length,
      characters: text.length,
    });
  } catch (error) {
    console.error('Error parsing PDF:', error);
    res.status(500).json({ 
      error: 'Failed to parse PDF',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

async function extractTextFromPDF(buffer: Buffer): Promise<string> {
  try {
    // Use pdf-parse library for proper PDF text extraction
    const data = await pdf(buffer);
    
    // Clean and format the extracted text
    let text = data.text;
    
    // Remove excessive whitespace
    text = text.replace(/\s+/g, ' ');
    
    // Remove non-printable characters except newlines
    text = text.replace(/[^\x20-\x7E\n]/g, '');
    
    // Normalize line breaks
    text = text.replace(/\n\s*\n/g, '\n');
    
    // Trim
    text = text.trim();
    
    return text;
  } catch (error) {
    console.error('PDF parsing error:', error);
    throw new Error('Failed to extract text from PDF');
  }
}
