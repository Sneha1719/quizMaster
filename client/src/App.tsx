import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Brain } from "lucide-react";
import Home from "@/pages/home";
import Quiz from "@/pages/quiz";
import Results from "@/pages/results";
import NotFound from "@/pages/not-found";

function Navigation() {
  return (
    <nav className="bg-card border-b border-border shadow-sm">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <div className="flex items-center space-x-2">
            <Brain className="w-6 h-6 text-primary" />
            <h1 className="text-xl font-bold text-foreground">QuizMaster</h1>
          </div>
          <div className="text-sm text-muted-foreground">
            Quiz Mode
          </div>
        </div>
      </div>
    </nav>
  );
}

function MainContent() {
  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/quiz/:sessionId">
          {(params) => <Quiz sessionId={params.sessionId} />}
        </Route>
        <Route path="/results/:sessionId">
          {(params) => <Results sessionId={params.sessionId} />}
        </Route>
        <Route component={NotFound} />
      </Switch>
    </main>
  );
}

function Footer() {
  return (
    <footer className="bg-card border-t border-border mt-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center text-sm text-muted-foreground">
          <p>&copy; 2024 QuizMaster. Built with React and powered by Open Trivia Database.</p>
          <div className="mt-2 space-x-4">
            <a href="#" className="hover:text-primary transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-primary transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-primary transition-colors">Contact</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-background font-sans antialiased">
          <Navigation />
          <MainContent />
          <Footer />
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
