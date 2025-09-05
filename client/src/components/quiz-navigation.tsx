import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface QuizNavigationProps {
  currentQuestionIndex: number;
  totalQuestions: number;
  hasSelectedAnswer: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onFinish: () => void;
}

export function QuizNavigation({ 
  currentQuestionIndex, 
  totalQuestions, 
  hasSelectedAnswer, 
  onPrevious, 
  onNext, 
  onFinish 
}: QuizNavigationProps) {
  const isFirstQuestion = currentQuestionIndex === 0;
  const isLastQuestion = currentQuestionIndex === totalQuestions - 1;

  return (
    <div className="flex justify-between items-center">
      <Button
        variant="outline"
        onClick={onPrevious}
        disabled={isFirstQuestion}
        className="flex items-center space-x-2"
        data-testid="button-previous"
      >
        <ChevronLeft className="w-4 h-4" />
        <span>Previous</span>
      </Button>

      <div className="text-sm text-muted-foreground" data-testid="text-answer-status">
        {hasSelectedAnswer ? 'Answer selected' : 'Select an answer to continue'}
      </div>

      <Button
        onClick={isLastQuestion ? onFinish : onNext}
        disabled={!hasSelectedAnswer}
        className="flex items-center space-x-2"
        data-testid={isLastQuestion ? "button-finish" : "button-next"}
      >
        <span>{isLastQuestion ? 'Finish Quiz' : 'Next'}</span>
        <ChevronRight className="w-4 h-4" />
      </Button>
    </div>
  );
}
