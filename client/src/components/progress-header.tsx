import { Clock } from "lucide-react";

interface ProgressHeaderProps {
  currentQuestionIndex: number;
  totalQuestions: number;
  score: number;
  timeRemaining?: number;
}

export function ProgressHeader({ 
  currentQuestionIndex, 
  totalQuestions, 
  score, 
  timeRemaining 
}: ProgressHeaderProps) {
  const progressPercentage = ((currentQuestionIndex + 1) / totalQuestions) * 100;
  
  return (
    <div className="bg-card rounded-lg shadow-sm p-6 mb-6">
      <div className="flex justify-between items-center mb-4">
        <div className="text-sm font-medium text-muted-foreground">
          <span data-testid="text-question-progress">{currentQuestionIndex + 1}</span> of {totalQuestions}
        </div>
        <div className="text-sm font-medium text-muted-foreground">
          Score: <span data-testid="text-current-score" className="text-primary font-semibold">{score}</span>/{totalQuestions}
        </div>
      </div>
      
      <div className="w-full bg-secondary rounded-full h-2">
        <div 
          className="bg-primary h-2 rounded-full transition-all duration-300 ease-out"
          style={{ width: `${progressPercentage}%` }}
          data-testid="progress-bar"
        />
      </div>
      
      {timeRemaining !== undefined && (
        <div className="flex items-center justify-center mt-4">
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <Clock className="w-4 h-4" />
            <span>
              Time remaining: 
              <span 
                className={`font-medium ml-1 ${timeRemaining <= 10 ? 'text-destructive font-bold' : 'text-foreground'}`}
                data-testid="text-time-remaining"
              >
                {timeRemaining}
              </span>s
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
