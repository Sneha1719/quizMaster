import { z } from "zod";

export const triviaQuestionSchema = z.object({
  category: z.string(),
  type: z.literal("multiple"),
  difficulty: z.enum(["easy", "medium", "hard"]),
  question: z.string(),
  correct_answer: z.string(),
  incorrect_answers: z.array(z.string()).length(3),
});

export const triviaResponseSchema = z.object({
  response_code: z.number(),
  results: z.array(triviaQuestionSchema),
});

export const quizQuestionSchema = z.object({
  id: z.string(),
  category: z.string(),
  difficulty: z.enum(["easy", "medium", "hard"]),
  question: z.string(),
  options: z.array(z.string()).length(4),
  correctAnswer: z.string(),
});

export const userAnswerSchema = z.object({
  questionId: z.string(),
  selectedAnswer: z.string(),
  isCorrect: z.boolean(),
  timeSpent: z.number().optional(),
});

export const quizSessionSchema = z.object({
  id: z.string(),
  questions: z.array(quizQuestionSchema),
  userAnswers: z.array(userAnswerSchema),
  score: z.number(),
  totalQuestions: z.number(),
  completedAt: z.date().optional(),
});

export type TriviaQuestion = z.infer<typeof triviaQuestionSchema>;
export type TriviaResponse = z.infer<typeof triviaResponseSchema>;
export type QuizQuestion = z.infer<typeof quizQuestionSchema>;
export type UserAnswer = z.infer<typeof userAnswerSchema>;
export type QuizSession = z.infer<typeof quizSessionSchema>;
