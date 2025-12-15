export interface QuizQuestion {
  id: number;
  question: string;
  options: {
    [key: string]: string;
  };
  correctAnswer: string;
  userAnswer?: string;
  isCorrect?: boolean;
  explanation?: string;
}

export interface ParsedQuiz {
  title: string;
  questions: QuizQuestion[];
}
