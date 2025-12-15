import type { ParsedQuiz, QuizQuestion } from '@/types/quiz';

export function parseQuizText(text: string): ParsedQuiz | null {
  try {
    const questions: QuizQuestion[] = [];
    
    // 1. Pre-process text: Normalize line endings and clean up markdown
    const cleanText = text.replace(/\r\n/g, '\n').replace(/```json\n?|\n?```/g, '').trim();

    // Check if the text is already valid JSON
    try {
      const jsonData = JSON.parse(cleanText);
      if (jsonData.questions && Array.isArray(jsonData.questions)) {
        return {
          title: jsonData.title || 'Generated Quiz',
          questions: jsonData.questions.map((q: any, index: number) => ({
            id: q.id || index + 1,
            question: q.question,
            options: q.options,
            correctAnswer: q.correctAnswer,
          })),
        };
      }
    } catch (e) {
      // Not JSON, so proceed with text parsing.
    }


    // 2. Split into blocks. Handles various question prefixes.
    const questionBlocks = cleanText.split(/\n\s*(?=(?:Question\s*)?\d+[:.)])/);

    if (questionBlocks.length <= 1 && cleanText.includes('1.')) {
        // Fallback for cases where the split logic fails, e.g. no newlines between questions.
        // This is less reliable but better than nothing.
    }


    questionBlocks.forEach((block) => {
      const trimmedBlock = block.trim();
      if (!trimmedBlock) return;

      const lines = trimmedBlock.split('\n').filter(line => line.trim() !== '');
      if (lines.length < 3) return; // Must have at least a question, one option, and an answer.

      const questionTextMatch = lines[0].match(/^(?:Question\s*)?\d+[:.)]\s*(.*)/);
      const questionText = (questionTextMatch ? questionTextMatch[1] : lines[0]).trim();
      
      const options: { [key: string]: string } = {};
      let correctAnswer = '';
      const optionLines = lines.slice(1);
      
      const answerRegex = /^\s*(?:Correct Answer|Answer|ANS)\s*[:]?\s*([A-F])\s*$/i;

      for (const line of optionLines) {
        const optionMatch = line.match(/^\s*\(([A-F])\)|([A-F])[.)]\s+(.*)/i);
        const answerMatch = line.match(answerRegex);

        if (answerMatch) {
            correctAnswer = answerMatch[1].toUpperCase();
        } else if (optionMatch) {
          const key = (optionMatch[1] || optionMatch[2]).toUpperCase();
          let value = (optionMatch[3] || '').trim();

          // Handle cases where answer is marked with a '*'
          if (value.endsWith('*')) {
            value = value.slice(0, -1).trim();
            correctAnswer = key;
          }
          options[key] = value;
        }
      }

      // If no correct answer was found, check the options again for asterisks
      if (!correctAnswer) {
          for (const key in options) {
              if (options[key].includes('*')) {
                  options[key] = options[key].replace('*', '').trim();
                  correctAnswer = key;
                  break;
              }
          }
      }

      if (questionText && Object.keys(options).length > 1 && correctAnswer) {
        questions.push({
          id: questions.length + 1,
          question: questionText,
          options,
          correctAnswer,
        });
      }
    });

    if (questions.length === 0) {
      console.warn("Parser failed to extract any valid questions from the text.");
      return null;
    }

    return {
      title: 'Generated Quiz',
      questions,
    };
  } catch (error) {
    console.error("Fatal error in parseQuizText:", error);
    return null;
  }
}
