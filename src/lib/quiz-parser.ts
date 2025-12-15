import type { QuizQuestion, ParsedQuiz } from '@/types/quiz';

export function parseQuizText(text: string): ParsedQuiz | null {
  try {
    const questions: QuizQuestion[] = [];
    // Split by variations of question numbering, e.g., "1.", "1)", "Question 1:"
    const questionBlocks = text.trim().split(/\n?(?=Question \d+:|\d+[.)])/);

    questionBlocks.forEach((block, index) => {
      if (block.trim() === '') return;

      const lines = block.trim().split('\n');
      if (lines.length < 2) return;

      // Extract question text, removing the number/prefix
      const questionMatch = lines[0].match(/^(?:Question \d+:|\d+[.)])\s*(.*)/);
      const questionText = questionMatch ? questionMatch[1].trim() : lines[0].trim();

      const options: { [key: string]: string } = {};
      let correctAnswer = '';

      const optionRegex = /^([A-Da-d])[.)]\s(.*)/;
      const answerRegex = /Correct Answer:\s*([A-Da-d])/;

      lines.slice(1).forEach(line => {
        const optionMatch = line.trim().match(optionRegex);
        if (optionMatch) {
          options[optionMatch[1].toUpperCase()] = optionMatch[2].trim();
        }

        const answerMatch = line.match(answerRegex);
        if (answerMatch) {
          correctAnswer = answerMatch[1].trim().toUpperCase();
        }
      });
      
      if (questionText && Object.keys(options).length > 0 && correctAnswer) {
        questions.push({
          id: questions.length + 1,
          question: questionText,
          options,
          correctAnswer,
        });
      }
    });

    if (questions.length === 0) {
        console.error("Failed to parse any questions from text:", text);
        return null;
    }

    return {
      title: 'Generated Quiz',
      questions,
    };
  } catch (error) {
    console.error("Error parsing quiz text:", error);
    return null;
  }
}
