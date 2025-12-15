// src/ai/flows/generate-quiz-from-text.ts
'use server';
/**
 * @fileOverview Generates a quiz from the text extracted from a file.
 *
 * - generateQuizFromText - A function that generates a quiz from the given text.
 * - GenerateQuizFromTextInput - The input type for the generateQuizFromText function.
 * - GenerateQuizFromTextOutput - The return type for the generateQuizFromText function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateQuizFromTextInputSchema = z.object({
  text: z.string().describe('The text extracted from the uploaded file.'),
});

export type GenerateQuizFromTextInput = z.infer<typeof GenerateQuizFromTextInputSchema>;

const GenerateQuizFromTextOutputSchema = z.object({
  quiz: z.string().describe('The generated quiz questions and answers.'),
});

export type GenerateQuizFromTextOutput = z.infer<typeof GenerateQuizFromTextOutputSchema>;

export async function generateQuizFromText(input: GenerateQuizFromTextInput): Promise<GenerateQuizFromTextOutput> {
  return generateQuizFromTextFlow(input);
}

const generateQuizPrompt = ai.definePrompt({
  name: 'generateQuizPrompt',
  input: {schema: GenerateQuizFromTextInputSchema},
  output: {schema: GenerateQuizFromTextOutputSchema},
  prompt: `You are a quiz generator. Generate a quiz based on the following text. The quiz should include multiple choice questions with 4 options each, and should indicate the correct answer.

Text: {{{text}}}`,
});

const generateQuizFromTextFlow = ai.defineFlow(
  {
    name: 'generateQuizFromTextFlow',
    inputSchema: GenerateQuizFromTextInputSchema,
    outputSchema: GenerateQuizFromTextOutputSchema,
  },
  async input => {
    const {output} = await generateQuizPrompt(input);
    return output!;
  }
);
