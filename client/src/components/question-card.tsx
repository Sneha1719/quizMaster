import type { QuizQuestion } from "@shared/schema";

interface QuestionCardProps {
  question: QuizQuestion;
  selectedAnswer: string | null;
  onAnswerSelect: (answer: string) => void;
}

export function QuestionCard({ question, selectedAnswer, onAnswerSelect }: QuestionCardProps) {
  return (
    <div className="bg-card rounded-lg shadow-lg p-8 mb-6">
      <div className="mb-6">
        <div className="inline-block bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-medium mb-4">
          {question.category}
        </div>
        <h2 className="text-2xl font-semibold text-foreground leading-relaxed mb-2" data-testid="text-question">
          {question.question}
        </h2>
        <div className="text-sm text-muted-foreground">
          Difficulty: <span className="capitalize font-medium">{question.difficulty}</span>
        </div>
      </div>

      <div className="space-y-3">
        {question.options.map((option, index) => {
          const letter = String.fromCharCode(65 + index); // A, B, C, D
          const isSelected = selectedAnswer === option;
          
          return (
            <button
              key={index}
              className={`w-full text-left p-4 border-2 rounded-lg transition-all duration-200 group hover:border-primary hover:bg-primary/5 hover:-translate-y-0.5 hover:shadow-lg ${
                isSelected 
                  ? 'border-primary bg-primary/5' 
                  : 'border-border'
              }`}
              onClick={() => onAnswerSelect(option)}
              data-testid={`button-option-${letter.toLowerCase()}`}
            >
              <div className="flex items-center space-x-3">
                <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm font-medium transition-colors ${
                  isSelected
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground'
                }`}>
                  {letter}
                </div>
                <span className="text-foreground font-medium">{option}</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
