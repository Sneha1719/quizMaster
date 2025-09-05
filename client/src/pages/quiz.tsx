import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { LoadingState } from "@/components/loading-state";
import { ErrorState } from "@/components/error-state";
import { ProgressHeader } from "@/components/progress-header";
import { QuestionCard } from "@/components/question-card";
import { QuizNavigation } from "@/components/quiz-navigation";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { QuizSession, UserAnswer } from "@shared/schema";
import type { QuizState } from "@/lib/quiz-types";

interface QuizPageProps {
  sessionId: string;
}

export default function Quiz({ sessionId }: QuizPageProps) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [quizState, setQuizState] = useState<QuizState>({
    sessionId,
    currentQuestionIndex: 0,
    selectedAnswer: null,
    timeRemaining: 30,
    isTimerActive: true,
  });

  // Fetch quiz session
  const { data: session, isLoading, isError, refetch } = useQuery<QuizSession>({
    queryKey: ["/api/quiz", sessionId],
    enabled: !!sessionId,
  });

  // Submit answer mutation
  const submitAnswerMutation = useMutation({
    mutationFn: async (answerData: UserAnswer) => {
      const response = await apiRequest("POST", `/api/quiz/${sessionId}/answer`, answerData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/quiz", sessionId] });
    },
    onError: (error) => {
      toast({
        title: "Failed to submit answer",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
    },
  });

  // Complete quiz mutation
  const completeQuizMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", `/api/quiz/${sessionId}/complete`);
      return response.json();
    },
    onSuccess: () => {
      setLocation(`/results/${sessionId}`);
    },
    onError: (error) => {
      toast({
        title: "Failed to complete quiz",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
    },
  });

  // Timer effect
  useEffect(() => {
    if (!quizState.isTimerActive || quizState.timeRemaining <= 0) return;

    const timer = setInterval(() => {
      setQuizState(prev => {
        if (prev.timeRemaining <= 1) {
          // Auto-submit empty answer when time runs out
          handleTimeUp();
          return { ...prev, timeRemaining: 0, isTimerActive: false };
        }
        return { ...prev, timeRemaining: prev.timeRemaining - 1 };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [quizState.isTimerActive, quizState.timeRemaining]);

  const handleTimeUp = () => {
    if (!session || !session.questions[quizState.currentQuestionIndex]) return;

    const question = session.questions[quizState.currentQuestionIndex];
    const answerData: UserAnswer = {
      questionId: question.id,
      selectedAnswer: "",
      isCorrect: false,
      timeSpent: 30,
    };

    submitAnswerMutation.mutate(answerData);
    
    // Move to next question or finish quiz
    if (quizState.currentQuestionIndex < session.questions.length - 1) {
      handleNextQuestion();
    } else {
      completeQuizMutation.mutate();
    }
  };

  const handleAnswerSelect = (answer: string) => {
    setQuizState(prev => ({ ...prev, selectedAnswer: answer }));
  };

  const handleNextQuestion = () => {
    if (!session || !quizState.selectedAnswer) return;

    const question = session.questions[quizState.currentQuestionIndex];
    const isCorrect = quizState.selectedAnswer === question.correctAnswer;
    const timeSpent = 30 - quizState.timeRemaining;

    const answerData: UserAnswer = {
      questionId: question.id,
      selectedAnswer: quizState.selectedAnswer,
      isCorrect,
      timeSpent,
    };

    submitAnswerMutation.mutate(answerData);

    if (quizState.currentQuestionIndex < session.questions.length - 1) {
      setQuizState(prev => ({
        ...prev,
        currentQuestionIndex: prev.currentQuestionIndex + 1,
        selectedAnswer: null,
        timeRemaining: 30,
        isTimerActive: true,
      }));
    } else {
      completeQuizMutation.mutate();
    }
  };

  const handlePreviousQuestion = () => {
    if (quizState.currentQuestionIndex > 0) {
      const previousAnswer = session?.userAnswers.find(
        answer => answer.questionId === session.questions[quizState.currentQuestionIndex - 1].id
      );

      setQuizState(prev => ({
        ...prev,
        currentQuestionIndex: prev.currentQuestionIndex - 1,
        selectedAnswer: previousAnswer?.selectedAnswer || null,
        timeRemaining: 30,
        isTimerActive: true,
      }));
    }
  };

  const handleFinishQuiz = () => {
    if (!session || !quizState.selectedAnswer) return;

    const question = session.questions[quizState.currentQuestionIndex];
    const isCorrect = quizState.selectedAnswer === question.correctAnswer;
    const timeSpent = 30 - quizState.timeRemaining;

    const answerData: UserAnswer = {
      questionId: question.id,
      selectedAnswer: quizState.selectedAnswer,
      isCorrect,
      timeSpent,
    };

    submitAnswerMutation.mutate(answerData);
    completeQuizMutation.mutate();
  };

  if (isLoading) {
    return <LoadingState />;
  }

  if (isError || !session) {
    return (
      <ErrorState
        message="Failed to load quiz session"
        onRetry={() => refetch()}
      />
    );
  }

  const currentQuestion = session.questions[quizState.currentQuestionIndex];
  if (!currentQuestion) {
    return (
      <ErrorState
        message="Question not found"
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <div>
      <ProgressHeader
        currentQuestionIndex={quizState.currentQuestionIndex}
        totalQuestions={session.totalQuestions}
        score={session.score}
        timeRemaining={quizState.timeRemaining}
      />

      <QuestionCard
        question={currentQuestion}
        selectedAnswer={quizState.selectedAnswer}
        onAnswerSelect={handleAnswerSelect}
      />

      <QuizNavigation
        currentQuestionIndex={quizState.currentQuestionIndex}
        totalQuestions={session.totalQuestions}
        hasSelectedAnswer={!!quizState.selectedAnswer}
        onPrevious={handlePreviousQuestion}
        onNext={handleNextQuestion}
        onFinish={handleFinishQuiz}
      />
    </div>
  );
}
