'use server';
/**
 * @fileOverview Generates a quiz from the text extracted from a file.
 *
 * - generateQuizFromFile - A function that generates a quiz from the given file data.
 * - GenerateQuizFromFileInput - The input type for the generateQuizFromFile function.
 * - GenerateQuizFromFileOutput - The return type for the generateQuizFromFile function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import pdf from 'pdf-parse';

const GenerateQuizFromFileInputSchema = z.object({
  fileDataUri: z
    .string()
    .describe(
      "A file, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});

export type GenerateQuizFromFileInput = z.infer<typeof GenerateQuizFromFileInputSchema>;

const GenerateQuizFromFileOutputSchema = z.object({
  quiz: z.string().describe('The generated quiz questions and answers.'),
});

export type GenerateQuizFromFileOutput = z.infer<typeof GenerateQuizFromFileOutputSchema>;

export async function generateQuizFromFile(input: GenerateQuizFromFileInput): Promise<GenerateQuizFromFileOutput> {
  return generateQuizFromFileFlow(input);
}

const generateQuizPrompt = ai.definePrompt({
  name: 'generateQuizPrompt',
  input: {schema: z.object({text: z.string()})},
  output: {schema: GenerateQuizFromFileOutputSchema},
  prompt: `You are a quiz generator. Generate a quiz based on the following text. The quiz should include multiple choice questions with 4 options each, and should indicate the correct answer.

Text: {{{text}}}`,
});

const generateQuizFromImagePrompt = ai.definePrompt({
    name: 'generateQuizFromImagePrompt',
    input: {schema: z.object({fileDataUri: z.string()})},
    output: {schema: GenerateQuizFromFileOutputSchema},
    prompt: `You are a quiz generator. Generate a quiz based on the content of the following image. The quiz should include multiple choice questions with 4 options each, and should indicate the correct answer.

Image: {{media url=fileDataUri}}`,
  });

const generateQuizFromFileFlow = ai.defineFlow(
  {
    name: 'generateQuizFromFileFlow',
    inputSchema: GenerateQuizFromFileInputSchema,
    outputSchema: GenerateQuizFromFileOutputSchema,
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
        const { output } = await generateQuizFromImagePrompt({ fileDataUri });
        return output!;
    } else {
        text = Buffer.from(base64Data, 'base64').toString('utf-8');
    }

    const {output} = await generateQuizPrompt({ text });
    return output!;
  }
);
