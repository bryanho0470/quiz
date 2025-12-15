'use server';
/**
 * @fileOverview Provides AI-powered feedback on quiz answers.
 *
 * - provideFeedback - A function that generates feedback for quiz answers.
 * - ProvideFeedbackInput - The input type for the provideFeedback function.
 * - ProvideFeedbackOutput - The return type for the provideFeedback function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ProvideFeedbackInputSchema = z.object({
  quizQuestions: z.array(
    z.object({
      question: z.string().describe('The quiz question.'),
      correctAnswer: z.string().describe('The correct answer to the question.'),
      userAnswer: z.string().describe('The user\'s answer to the question.'),
    })
  ).describe('An array of quiz questions, correct answers, and user answers.'),
});
export type ProvideFeedbackInput = z.infer<typeof ProvideFeedbackInputSchema>;

const ProvideFeedbackOutputSchema = z.object({
  feedback: z.array(
    z.object({
      question: z.string().describe('The quiz question.'),
      isCorrect: z.boolean().describe('Whether the user\'s answer was correct.'),
      explanation: z.string().describe('An explanation of why the answer was correct or incorrect.'),
    })
  ).describe('An array of feedback objects for each quiz question.'),
});
export type ProvideFeedbackOutput = z.infer<typeof ProvideFeedbackOutputSchema>;

export async function provideFeedback(input: ProvideFeedbackInput): Promise<ProvideFeedbackOutput> {
  return provideFeedbackFlow(input);
}

const provideFeedbackPrompt = ai.definePrompt({
  name: 'provideFeedbackPrompt',
  input: {schema: ProvideFeedbackInputSchema},
  output: {schema: ProvideFeedbackOutputSchema},
  prompt: `You are an AI quiz feedback assistant. You will receive a list of quiz questions, the correct answers, and the user's answers.

  For each question, you will determine if the user's answer was correct. Then, you will provide a short explanation of why the answer was correct or incorrect.

  Make sure your response includes the user's answer, the correct answer, and an explanation for each question.

  Here are the quiz questions and answers:
  {{#each quizQuestions}}
    Question: {{this.question}}
    Correct Answer: {{this.correctAnswer}}
    User Answer: {{this.userAnswer}}
  {{/each}}`,
});

const provideFeedbackFlow = ai.defineFlow(
  {
    name: 'provideFeedbackFlow',
    inputSchema: ProvideFeedbackInputSchema,
    outputSchema: ProvideFeedbackOutputSchema,
  },
  async input => {
    const {output} = await provideFeedbackPrompt(input);
    return output!;
  }
);
