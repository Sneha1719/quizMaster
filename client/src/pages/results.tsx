import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Trophy, RefreshCw, Eye, Check, X, Clock, Star, ListChecks } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/loading-state";
import { ErrorState } from "@/components/error-state";
import type { QuizSession } from "@shared/schema";
import type { HighScore } from "@/lib/quiz-types";

interface ResultsPageProps {
  sessionId: string;
}

export default function Results({ sessionId }: ResultsPageProps) {
  const [, setLocation] = useLocation();

  // Fetch completed quiz session
  const { data: session, isLoading, isError, refetch } = useQuery<QuizSession>({
    queryKey: ["/api/quiz", sessionId],
    enabled: !!sessionId,
  });

  const handleRestartQuiz = () => {
    setLocation("/");
  };

  const getPerformanceMessage = (percentage: number) => {
    if (percentage >= 90) return "Outstanding! You're a trivia master!";
    if (percentage >= 80) return "Excellent work! You have great knowledge!";
    if (percentage >= 70) return "Great job! You have a solid understanding of the topics.";
    if (percentage >= 60) return "Good effort! Keep practicing to improve.";
    if (percentage >= 50) return "Not bad! There's room for improvement.";
    return "Keep studying and try again!";
  };

  const getPerformanceColor = (percentage: number) => {
    if (percentage >= 80) return "text-green-600";
    if (percentage >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const checkHighScore = (score: number, total: number) => {
    const percentage = Math.round((score / total) * 100);
    const existingHighScore = localStorage.getItem("quizHighScore");
    
    if (!existingHighScore) {
      const newHighScore: HighScore = {
        score,
        totalQuestions: total,
        percentage,
        date: new Date(),
      };
      localStorage.setItem("quizHighScore", JSON.stringify(newHighScore));
      return true;
    }

    const highScore: HighScore = JSON.parse(existingHighScore);
    if (percentage > highScore.percentage) {
      const newHighScore: HighScore = {
        score,
        totalQuestions: total,
        percentage,
        date: new Date(),
      };
      localStorage.setItem("quizHighScore", JSON.stringify(newHighScore));
      return true;
    }

    return false;
  };

  if (isLoading) {
    return <LoadingState />;
  }

  if (isError || !session) {
    return (
      <ErrorState
        message="Failed to load quiz results"
        onRetry={() => refetch()}
      />
    );
  }

  const percentage = Math.round((session.score / session.totalQuestions) * 100);
  const isNewHighScore = checkHighScore(session.score, session.totalQuestions);

  return (
    <div>
      {/* Score Summary */}
      <div className="bg-card rounded-lg shadow-lg p-8 text-center mb-8">
        <div className="mb-6">
          <div className="inline-block bg-primary/10 p-4 rounded-full mb-4">
            <Trophy className="w-12 h-12 text-primary" />
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Quiz Complete!</h1>
          <p className="text-xl text-muted-foreground">Your final score</p>
        </div>
        
        <div className="mb-6">
          <div className="text-6xl font-bold text-primary mb-2" data-testid="text-final-score">
            {session.score}
          </div>
          <div className="text-2xl text-muted-foreground">
            out of <span data-testid="text-total-questions">{session.totalQuestions}</span>
          </div>
          <div className="text-lg text-muted-foreground mt-2">
            <span data-testid="text-percentage">{percentage}</span>% correct
          </div>
        </div>

        {/* Performance Message */}
        <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 mb-6">
          <p className={`font-medium ${getPerformanceColor(percentage)}`}>
            {getPerformanceMessage(percentage)}
          </p>
        </div>

        {/* High Score Notice */}
        {isNewHighScore && (
          <div className="bg-accent border border-border rounded-lg p-4 mb-6">
            <div className="flex items-center justify-center space-x-2 text-accent-foreground">
              <Star className="w-5 h-5" />
              <span className="font-medium">New High Score!</span>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            onClick={handleRestartQuiz}
            className="flex items-center space-x-2"
            data-testid="button-restart-quiz"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Take Another Quiz</span>
          </Button>
        </div>
      </div>

      {/* Answer Review */}
      <div className="bg-card rounded-lg shadow-lg p-8">
        <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center space-x-2">
          <ListChecks className="w-6 h-6" />
          <span>Answer Review</span>
        </h2>

        <div className="space-y-6">
          {session.questions.map((question, index) => {
            const userAnswer = session.userAnswers.find(
              answer => answer.questionId === question.id
            );
            
            const isCorrect = userAnswer?.isCorrect ?? false;
            const wasAnswered = userAnswer?.selectedAnswer && userAnswer.selectedAnswer !== "";
            const wasTimedOut = !wasAnswered;

            let statusColor = "border-red-200 bg-red-50";
            let statusIcon = <X className="w-4 h-4 text-white" />;
            let statusText = "Incorrect";
            let statusBadgeColor = "bg-red-500";

            if (isCorrect) {
              statusColor = "border-green-200 bg-green-50";
              statusIcon = <Check className="w-4 h-4 text-white" />;
              statusText = "Correct";
              statusBadgeColor = "bg-green-500";
            } else if (wasTimedOut) {
              statusColor = "border-yellow-200 bg-yellow-50";
              statusIcon = <Clock className="w-4 h-4 text-white" />;
              statusText = "Timed Out";
              statusBadgeColor = "bg-yellow-500";
            }

            return (
              <div key={question.id} className={`border rounded-lg p-6 ${statusColor}`}>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-2">
                    <div className={`w-8 h-8 ${isCorrect ? 'bg-green-100 text-green-800' : wasTimedOut ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'} rounded-full flex items-center justify-center text-sm font-bold`}>
                      {index + 1}
                    </div>
                    <div className={`w-6 h-6 ${statusBadgeColor} rounded-full flex items-center justify-center`}>
                      {statusIcon}
                    </div>
                  </div>
                  <span className={`text-sm font-medium ${isCorrect ? 'text-green-700' : wasTimedOut ? 'text-yellow-700' : 'text-red-700'}`}>
                    {statusText}
                  </span>
                </div>
                
                <h3 className="font-semibold text-foreground mb-3">
                  {question.question}
                </h3>
                
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-muted-foreground">Your answer:</span>
                    <span className={`font-medium ${isCorrect ? 'text-green-700' : wasTimedOut ? 'text-yellow-700' : 'text-red-700'}`}>
                      {wasTimedOut ? "No answer (time expired)" : userAnswer?.selectedAnswer}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-muted-foreground">Correct answer:</span>
                    <span className="font-medium text-green-700">
                      {question.correctAnswer}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Detailed Score Summary Section */}
      <div className="bg-card rounded-lg shadow-lg p-8 mt-8">
        <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center space-x-2">
          <Trophy className="w-6 h-6" />
          <span>Detailed Score Summary</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Correct Answers */}
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
            <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-3">
              <Check className="w-6 h-6 text-white" />
            </div>
            <div className="text-2xl font-bold text-green-700" data-testid="text-correct-count">
              {session.userAnswers.filter(answer => answer.isCorrect).length}
            </div>
            <div className="text-sm text-green-600">Correct Answers</div>
          </div>

          {/* Incorrect Answers */}
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
            <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-3">
              <X className="w-6 h-6 text-white" />
            </div>
            <div className="text-2xl font-bold text-red-700" data-testid="text-incorrect-count">
              {session.userAnswers.filter(answer => !answer.isCorrect && answer.selectedAnswer).length}
            </div>
            <div className="text-sm text-red-600">Incorrect Answers</div>
          </div>

          {/* Timed Out */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
            <div className="w-12 h-12 bg-yellow-500 rounded-full flex items-center justify-center mx-auto mb-3">
              <Clock className="w-6 h-6 text-white" />
            </div>
            <div className="text-2xl font-bold text-yellow-700" data-testid="text-timeout-count">
              {session.userAnswers.filter(answer => !answer.selectedAnswer || answer.selectedAnswer === "").length}
            </div>
            <div className="text-sm text-yellow-600">Timed Out</div>
          </div>

          {/* Average Time */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
            <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-3">
              <Clock className="w-6 h-6 text-white" />
            </div>
            <div className="text-2xl font-bold text-blue-700" data-testid="text-average-time">
              {Math.round(session.userAnswers.reduce((acc, answer) => acc + (answer.timeSpent || 0), 0) / session.userAnswers.length)}s
            </div>
            <div className="text-sm text-blue-600">Avg. Time</div>
          </div>
        </div>

        {/* Performance by Difficulty */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-foreground mb-4">Performance by Difficulty</h3>
          <div className="space-y-3">
            {['easy', 'medium', 'hard'].map(difficulty => {
              const questionsOfDifficulty = session.questions.filter(q => q.difficulty === difficulty);
              const correctAnswers = questionsOfDifficulty.filter(q => 
                session.userAnswers.find(a => a.questionId === q.id)?.isCorrect
              ).length;
              const totalQuestions = questionsOfDifficulty.length;
              const percentage = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;
              
              if (totalQuestions === 0) return null;
              
              return (
                <div key={difficulty} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <span className={`px-2 py-1 rounded text-xs font-medium capitalize ${
                      difficulty === 'easy' ? 'bg-green-100 text-green-800' :
                      difficulty === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {difficulty}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {correctAnswers}/{totalQuestions} correct
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-24 bg-secondary rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${
                          difficulty === 'easy' ? 'bg-green-500' :
                          difficulty === 'medium' ? 'bg-yellow-500' :
                          'bg-red-500'
                        }`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium">{percentage}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Performance by Category */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Performance by Category</h3>
          <div className="space-y-3">
            {Array.from(new Set(session.questions.map(q => q.category))).map(category => {
              const questionsOfCategory = session.questions.filter(q => q.category === category);
              const correctAnswers = questionsOfCategory.filter(q => 
                session.userAnswers.find(a => a.questionId === q.id)?.isCorrect
              ).length;
              const totalQuestions = questionsOfCategory.length;
              const percentage = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;
              
              return (
                <div key={category} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <span className="text-sm font-medium text-foreground truncate max-w-48">
                      {category}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {correctAnswers}/{totalQuestions} correct
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-24 bg-secondary rounded-full h-2">
                      <div 
                        className="bg-primary h-2 rounded-full"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium">{percentage}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="bg-gradient-to-r from-primary/10 to-accent/10 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Quick Stats</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground block">Total Time:</span>
              <span className="font-medium text-foreground">
                {Math.round(session.userAnswers.reduce((acc, answer) => acc + (answer.timeSpent || 0), 0))}s
              </span>
            </div>
            <div>
              <span className="text-muted-foreground block">Best Time:</span>
              <span className="font-medium text-foreground">
                {Math.min(...session.userAnswers.map(answer => answer.timeSpent || 30))}s
              </span>
            </div>
            <div>
              <span className="text-muted-foreground block">Accuracy:</span>
              <span className="font-medium text-foreground">{percentage}%</span>
            </div>
            <div>
              <span className="text-muted-foreground block">Grade:</span>
              <span className="font-medium text-foreground">
                {percentage >= 90 ? 'A+' : percentage >= 80 ? 'A' : percentage >= 70 ? 'B' : percentage >= 60 ? 'C' : 'F'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
