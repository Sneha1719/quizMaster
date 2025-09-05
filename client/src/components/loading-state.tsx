import { Brain } from "lucide-react";

export function LoadingState() {
  return (
    <div className="bg-card rounded-lg shadow-lg p-8 text-center">
      <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
      <h2 className="text-xl font-semibold text-foreground mb-2">Loading Quiz Questions...</h2>
      <p className="text-muted-foreground">Fetching questions from Open Trivia DB</p>
    </div>
  );
}
