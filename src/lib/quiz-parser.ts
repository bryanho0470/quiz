import type { QuizQuestion, ParsedQuiz } from '@/types/quiz';

export function parseQuizText(text: string): ParsedQuiz | null {
  try {
    const questions: QuizQuestion[] = [];
    
    // 1. Pre-process text: Normalize line endings
    const cleanText = text.replace(/\r\n/g, '\n');

    // 2. Split into blocks using a lookahead for Question Numbers.
    // Matches "1.", "1)", "Q1.", "Question 1:" followed by a space or newline
    const questionBlocks = cleanText.split(/\n\s*(?=(?:Question\s+|Q)?\d+[\.\):]\s+)/i);

    questionBlocks.forEach((block) => {
      if (!block.trim()) return;

      const lines = block.split('\n').map(l => l.trim()).filter(l => l !== '');
      if (lines.length === 0) return;

      // Variables to hold parsed data
      let questionBuffer: string[] = [];
      const options: { [key: string]: string } = {};
      let correctAnswer = '';
      let currentOptionKey: string | null = null;

      // Regex Definitions
      // Detects start of a question number (to clean it from the first line)
      const questionPrefixRegex = /^(?:Question\s+|Q)?\d+[\.\):]\s*/i;
      // Detects options like "A.", "a)", "(A)"
      const optionRegex = /^\(?([A-F])\)?[.::)]\s+(.*)/i;
      // Detects explicit answer lines
      const answerRegex = /^(?:Correct Answer|Answer|Ans):\s*([A-F])/i;

      // 3. State-based parsing loop
      lines.forEach((line, index) => {
        // A. Check for Explicit Answer line first
        const answerMatch = line.match(answerRegex);
        if (answerMatch) {
          correctAnswer = answerMatch[1].toUpperCase();
          return;
        }

        // B. Check for Option start
        const optionMatch = line.match(optionRegex);
        if (optionMatch) {
          const key = optionMatch[1].toUpperCase();
          let value = optionMatch[2].trim();
          
          // Check for asterisk indicating correct answer inline (e.g., "A. Paris *")
          if (value.endsWith('*') || line.includes('*')) {
             correctAnswer = key;
             value = value.replace(/\*/g, '').trim();
          }

          options[key] = value;
          currentOptionKey = key;
          return;
        }

        // C. Handling Multiline Content
        if (currentOptionKey) {
          // If we already have an option key, this line is likely a continuation of that option
          // Unless it looks like a new question (which shouldn't happen due to block splitting)
          options[currentOptionKey] += ` ${line}`;
        } else {
          // If no option started yet, this is part of the Question Text
          // Remove the numbering prefix only from the very first line
          if (index === 0) {
            questionBuffer.push(line.replace(questionPrefixRegex, ''));
          } else {
            questionBuffer.push(line);
          }
        }
      });

      const finalQuestionText = questionBuffer.join(' ').trim();

      // 4. Fallback: If no explicit answer found, check if an asterisk was missed in earlier regex logic
      // (This is covered by the inline check above, but safely retained if logic changes)
      
      // 5. Validation: Needs Text, >1 Option, and an Answer
      if (finalQuestionText && Object.keys(options).length >= 2 && correctAnswer) {
        questions.push({
          id: questions.length + 1,
          question: finalQuestionText,
          options,
          correctAnswer,
        });
      }
    });

    if (questions.length === 0) {
        console.warn("Parser found blocks but failed to validate any questions.");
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