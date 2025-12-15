'use server';

import { generateQuizFromFile, type GenerateQuizFromFileInput } from '@/ai/flows/generate-quiz-from-file';
import { provideFeedback, type ProvideFeedbackInput } from '@/ai/flows/provide-feedback-on-quiz-answers';
import { extractTextFromFile, type ExtractTextFromFileInput } from '@/ai/flows/extract-text-from-file';
import { parseQuizText } from '@/lib/quiz-parser';
import type { ParsedQuiz, QuizQuestion } from '@/types/quiz';


export async function extractTextAction(
  input: ExtractTextFromFileInput
): Promise<{ text: string | null; error?: string }> {
  try {
    if (!input.fileDataUri) {
        return { text: null, error: 'Please provide a file.' };
    }

    const result = await extractTextFromFile(input);
    if (!result.text) {
      return { text: null, error: 'Failed to extract text. The AI model did not return any content.' };
    }
    
    return { text: result.text };
  } catch (error) {
    console.error('Error in extractTextAction:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred while extracting text.';
    return { text: null, error: errorMessage };
  }
}

export async function generateQuizAction(
  input: GenerateQuizFromFileInput
): Promise<{ quiz: ParsedQuiz | null; error?: string }> {
  try {
    if (!input.fileDataUri) {
        return { quiz: null, error: 'Please provide a file.' };
    }

    const result = await generateQuizFromFile(input);
    if (!result.quiz) {
      return { quiz: null, error: 'Failed to generate quiz. The AI model did not return any content.' };
    }
    
    const parsedQuiz = parseQuizText(result.quiz);
    
    if (!parsedQuiz) {
      console.log('Raw quiz string from AI:', result.quiz);
      return { quiz: null, error: 'Failed to parse the generated quiz. The format was unexpected.' };
    }
    
    return { quiz: parsedQuiz };
  } catch (error) {
    console.error('Error in generateQuizAction:', error);
    return { quiz: null, error: 'An unexpected error occurred while generating the quiz.' };
  }
}

type FeedbackResult = QuizQuestion & {
  isCorrect?: boolean,
  explanation?: string
}

export async function getFeedbackAction(
  input: ProvideFeedbackInput
): Promise<{ feedback: FeedbackResult[] | null; error?: string }> {
  try {
    const result = await provideFeedback(input);
    if (!result.feedback) {
      return { feedback: null, error: 'Failed to get feedback from the AI model.' };
    }

    const feedbackMap = new Map(result.feedback.map(f => [f.question, f]));
    
    const enrichedFeedback = input.quizQuestions.map(originalQuestion => {
        const feedbackItem = feedbackMap.get(originalQuestion.question);
        return {
            ...originalQuestion,
            isCorrect: feedbackItem?.isCorrect,
            explanation: feedbackItem?.explanation,
        };
    }) as FeedbackResult[];
    
    return { feedback: enrichedFeedback };
  } catch (error) {
    console.error('Error in getFeedbackAction:', error);
    return { feedback: null, error: 'An unexpected error occurred while getting feedback.' };
  }
}
