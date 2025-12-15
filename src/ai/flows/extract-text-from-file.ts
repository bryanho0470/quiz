'use server';
/**
 * @fileOverview Extracts text from a file.
 *
 * - extractTextFromFile - A function that extracts text from the given file data.
 * - ExtractTextFromFileInput - The input type for the extractTextFromFile function.
 * - ExtractTextFromFileOutput - The return type for the extractTextFromFile function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import pdf from 'pdf-parse';

export const ExtractTextFromFileInputSchema = z.object({
  fileDataUri: z
    .string()
    .describe(
      "A file, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});

export type ExtractTextFromFileInput = z.infer<typeof ExtractTextFromFileInputSchema>;

export const ExtractTextFromFileOutputSchema = z.object({
  text: z.string().describe('The extracted text from the file.'),
});

export type ExtractTextFromFileOutput = z.infer<typeof ExtractTextFromFileOutputSchema>;

export async function extractTextFromFile(input: ExtractTextFromFileInput): Promise<ExtractTextFromFileOutput> {
  return extractTextFromFileFlow(input);
}

const extractTextFromImagePrompt = ai.definePrompt({
    name: 'extractTextFromImagePrompt',
    input: {schema: z.object({fileDataUri: z.string()})},
    output: {schema: ExtractTextFromFileOutputSchema},
    prompt: `You are a text extractor. Extract all text content from the following image.

Image: {{media url=fileDataUri}}`,
  });

const extractTextFromFileFlow = ai.defineFlow(
  {
    name: 'extractTextFromFileFlow',
    inputSchema: ExtractTextFromFileInputSchema,
    outputSchema: ExtractTextFromFileOutputSchema,
  },
  async input => {
    const { fileDataUri } = input;
    const [header, base64Data] = fileDataUri.split(',');
    const mimeType = header.split(':')[1].split(';')[0];
    
    let text = '';

    if (mimeType === 'application/pdf') {
        const pdfBuffer = Buffer.from(base64Data, 'base64');
        const data = await pdf(pdfBuffer);
        text = data.text;
    } else if (mimeType.startsWith('image/')) {
        const { output } = await extractTextFromImagePrompt({ fileDataUri });
        if (!output) {
          throw new Error('Failed to extract text from image.');
        }
        return output;
    } else {
        text = Buffer.from(base64Data, 'base64').toString('utf-8');
    }

    return { text };
  }
);
