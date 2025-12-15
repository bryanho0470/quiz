import type { QuizQuestion, ParsedQuiz } from '@/types/quiz';

export function parseQuizText(text: string): ParsedQuiz | null {
  try {
    const questions: QuizQuestion[] = [];
    // Split by variations of question numbering, e.g., "1.", "1)", "Question 1:"
    // This regex looks for a new line followed by a question marker.
    const questionBlocks = text.trim().split(/\n\s*\n*(?=(?:Question \d+|\d+)[.)])/);

    questionBlocks.forEach((block) => {
      if (block.trim() === '') return;

      const lines = block.trim().split('\n');
      if (lines.length < 2) return;

      // Extract question text, removing the number/prefix
      const questionMatch = lines[0].match(/^(?:Question \d+|\d+)[.)]?\s*(.*)/);
      const questionText = questionMatch ? questionMatch[1].trim() : lines[0].trim();

      const options: { [key: string]: string } = {};
      let correctAnswer = '';

      // More robust regex for options and answers
      const optionRegex = /^\s*([A-Da-d])[.)]\s+(.*)/;
      const answerRegex = /(?:Correct Answer|Answer):\s*([A-Da-d])/i;

      lines.slice(1).forEach(line => {
        const trimmedLine = line.trim();
        const optionMatch = trimmedLine.match(optionRegex);
        if (optionMatch) {
          const key = optionMatch[1].toUpperCase();
          const value = optionMatch[2].trim();
          // Prevent hallucinated options like "E. All of the above" if only A-D are present
          if (key.match(/[A-D]/)) {
            options[key] = value;
          }
        }

        const answerMatch = trimmedLine.match(answerRegex);
        if (answerMatch) {
          correctAnswer = answerMatch[1].trim().toUpperCase();
        }
      });
      
      // If correct answer is not found in a dedicated line, check if it's marked in the options
      if (!correctAnswer) {
          for (const line of lines.slice(1)) {
              if (line.includes('*')) {
                  const optionMatch = line.match(optionRegex);
                  if (optionMatch) {
                      correctAnswer = optionMatch[1].toUpperCase();
                      // Clean up the option text from the indicator
                      options[correctAnswer] = options[correctAnswer]?.replace('*', '').trim();
                  }
              }
          }
      }

      if (questionText && Object.keys(options).length >= 2 && correctAnswer) {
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
