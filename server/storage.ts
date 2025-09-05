import { type QuizSession, type QuizQuestion, type UserAnswer } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  createQuizSession(questions: QuizQuestion[]): Promise<QuizSession>;
  getQuizSession(id: string): Promise<QuizSession | undefined>;
  updateQuizSession(id: string, userAnswers: UserAnswer[]): Promise<QuizSession>;
  completeQuizSession(id: string): Promise<QuizSession>;
}

export class MemStorage implements IStorage {
  private quizSessions: Map<string, QuizSession>;

  constructor() {
    this.quizSessions = new Map();
  }

  async createQuizSession(questions: QuizQuestion[]): Promise<QuizSession> {
    const id = randomUUID();
    const session: QuizSession = {
      id,
      questions,
      userAnswers: [],
      score: 0,
      totalQuestions: questions.length,
    };
    this.quizSessions.set(id, session);
    return session;
  }

  async getQuizSession(id: string): Promise<QuizSession | undefined> {
    return this.quizSessions.get(id);
  }

  async updateQuizSession(id: string, userAnswers: UserAnswer[]): Promise<QuizSession> {
    const session = this.quizSessions.get(id);
    if (!session) {
      throw new Error("Quiz session not found");
    }

    const score = userAnswers.filter(answer => answer.isCorrect).length;
    const updatedSession: QuizSession = {
      ...session,
      userAnswers,
      score,
    };

    this.quizSessions.set(id, updatedSession);
    return updatedSession;
  }

  async completeQuizSession(id: string): Promise<QuizSession> {
    const session = this.quizSessions.get(id);
    if (!session) {
      throw new Error("Quiz session not found");
    }

    const completedSession: QuizSession = {
      ...session,
      completedAt: new Date(),
    };

    this.quizSessions.set(id, completedSession);
    return completedSession;
  }
}

export const storage = new MemStorage();
