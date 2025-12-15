'use server';

import { generateQuizFromText, GenerateQuizFromTextInput } from '@/ai/flows/generate-quiz-from-text';
import { provideFeedback, ProvideFeedbackInput } from '@/ai/flows/provide-feedback-on-quiz-answers';
import { parseQuizText } from '@/lib/quiz-parser';
import type { ParsedQuiz, QuizQuestion } from '@/types/quiz';

export async function generateQuizAction(
  input: GenerateQuizFromTextInput
): Promise<{ quiz: ParsedQuiz | null; error?: string }> {
  try {
    if (!input.text || input.text.trim().length < 50) {
      return { quiz: null, error: 'Please provide a text with at least 50 characters.' };
    }
    
    const result = await generateQuizFromText(input);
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
