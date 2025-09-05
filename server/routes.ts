import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { triviaResponseSchema, type QuizQuestion, userAnswerSchema } from "@shared/schema";
import { z } from "zod";
import { randomUUID } from "crypto";

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function decodeHtmlEntities(text: string): string {
  const textarea = { innerHTML: text };
  return text
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&ldquo;/g, '"')
    .replace(/&rdquo;/g, '"')
    .replace(/&lsquo;/g, "'")
    .replace(/&rsquo;/g, "'");
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Start a new quiz session
  app.post("/api/quiz/start", async (req, res) => {
    try {
      // Fetch questions from Open Trivia DB
      const response = await fetch("https://opentdb.com/api.php?amount=10&type=multiple");
      const data = await response.json();
      
      const validatedData = triviaResponseSchema.parse(data);
      
      if (validatedData.response_code !== 0) {
        return res.status(400).json({ 
          message: "Failed to fetch quiz questions from Open Trivia DB",
          error: `Response code: ${validatedData.response_code}` 
        });
      }

      // Transform trivia questions to quiz questions
      const questions: QuizQuestion[] = validatedData.results.map(triviaQ => {
        const allOptions = [triviaQ.correct_answer, ...triviaQ.incorrect_answers];
        const shuffledOptions = shuffleArray(allOptions);
        
        return {
          id: randomUUID(),
          category: decodeHtmlEntities(triviaQ.category),
          difficulty: triviaQ.difficulty,
          question: decodeHtmlEntities(triviaQ.question),
          options: shuffledOptions.map(decodeHtmlEntities),
          correctAnswer: decodeHtmlEntities(triviaQ.correct_answer),
        };
      });

      const session = await storage.createQuizSession(questions);
      res.json(session);
    } catch (error) {
      console.error("Error starting quiz:", error);
      res.status(500).json({ 
        message: "Failed to start quiz. Please try again.",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Get quiz session
  app.get("/api/quiz/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const session = await storage.getQuizSession(sessionId);
      
      if (!session) {
        return res.status(404).json({ message: "Quiz session not found" });
      }

      res.json(session);
    } catch (error) {
      console.error("Error getting quiz session:", error);
      res.status(500).json({ message: "Failed to get quiz session" });
    }
  });

  // Submit answer
  app.post("/api/quiz/:sessionId/answer", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const answerData = userAnswerSchema.parse(req.body);
      
      const session = await storage.getQuizSession(sessionId);
      if (!session) {
        return res.status(404).json({ message: "Quiz session not found" });
      }

      // Update user answers
      const existingAnswerIndex = session.userAnswers.findIndex(
        answer => answer.questionId === answerData.questionId
      );

      if (existingAnswerIndex >= 0) {
        session.userAnswers[existingAnswerIndex] = answerData;
      } else {
        session.userAnswers.push(answerData);
      }

      const updatedSession = await storage.updateQuizSession(sessionId, session.userAnswers);
      res.json(updatedSession);
    } catch (error) {
      console.error("Error submitting answer:", error);
      res.status(500).json({ message: "Failed to submit answer" });
    }
  });

  // Complete quiz
  app.post("/api/quiz/:sessionId/complete", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const completedSession = await storage.completeQuizSession(sessionId);
      res.json(completedSession);
    } catch (error) {
      console.error("Error completing quiz:", error);
      res.status(500).json({ message: "Failed to complete quiz" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
