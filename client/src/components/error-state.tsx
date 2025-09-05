import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({ message = "Failed to Load Questions", onRetry }: ErrorStateProps) {
  return (
    <div className="bg-card rounded-lg shadow-lg p-8 text-center">
      <div className="bg-destructive/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
        <AlertCircle className="w-8 h-8 text-destructive" />
      </div>
      <h2 className="text-xl font-semibold text-foreground mb-2">{message}</h2>
      <p className="text-muted-foreground mb-6">
        Unable to fetch quiz questions. Please check your connection and try again.
      </p>
      {onRetry && (
        <Button onClick={onRetry} data-testid="button-retry">
          Try Again
        </Button>
      )}
    </div>
  );
}
