export interface QuizState {
  sessionId: string | null;
  currentQuestionIndex: number;
  selectedAnswer: string | null;
  timeRemaining: number;
  isTimerActive: boolean;
}

export interface HighScore {
  score: number;
  totalQuestions: number;
  percentage: number;
  date: Date;
}
