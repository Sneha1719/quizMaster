import { useState } from "react";
import { useLocation } from "wouter";
import { Brain } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/loading-state";
import { ErrorState } from "@/components/error-state";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { QuizSession } from "@shared/schema";

export default function Home() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const startQuizMutation = useMutation({
    mutationFn: async (): Promise<QuizSession> => {
      const response = await apiRequest("POST", "/api/quiz/start");
      return response.json();
    },
    onSuccess: (session) => {
      setLocation(`/quiz/${session.id}`);
    },
    onError: (error) => {
      toast({
        title: "Failed to start quiz",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
    },
  });

  if (startQuizMutation.isPending) {
    return <LoadingState />;
  }

  if (startQuizMutation.isError) {
    return (
      <ErrorState
        message="Failed to start quiz"
        onRetry={() => startQuizMutation.mutate()}
      />
    );
  }

  return (
    <div className="text-center">
      <div className="bg-card rounded-lg shadow-lg p-12">
        <div className="bg-gradient-to-br from-primary/10 to-accent/10 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-8">
          <Brain className="w-12 h-12 text-primary" />
        </div>

        <h1 className="text-4xl font-bold text-foreground mb-4">Welcome to QuizMaster</h1>
        <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
          Test your knowledge with questions from various categories. Challenge yourself and see how much you really know!
        </p>

        <div className="bg-muted/50 rounded-lg p-6 mb-8 max-w-md mx-auto">
          <h3 className="font-semibold text-foreground mb-4">Quiz Details</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Questions:</span>
              <span className="font-medium">10</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Time per question:</span>
              <span className="font-medium">30 seconds</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Difficulty:</span>
              <span className="font-medium">Mixed</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Categories:</span>
              <span className="font-medium">General Knowledge</span>
            </div>
          </div>
        </div>

        <Button
          onClick={() => startQuizMutation.mutate()}
          className="px-8 py-4 text-lg font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-200"
          data-testid="button-start-quiz"
        >
          Start Quiz
        </Button>

        <p className="text-sm text-muted-foreground mt-6">
          Questions powered by Open Trivia Database
        </p>
      </div>
    </div>
  );
}
