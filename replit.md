# Overview

QuizMaster is a full-stack trivia quiz application that fetches questions from the Open Trivia Database API and provides an interactive quiz experience. The application features a React frontend with TypeScript, an Express.js backend, and uses PostgreSQL with Drizzle ORM for data persistence. The UI is built with shadcn/ui components and styled with Tailwind CSS.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Components**: shadcn/ui component library with Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **State Management**: TanStack Query (React Query) for server state and local React state for UI state
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Pattern**: RESTful API with JSON responses
- **Middleware**: Express middleware for JSON parsing, CORS, and request logging
- **Error Handling**: Centralized error handling with status codes and JSON error responses

## Data Storage Solutions
- **Database**: PostgreSQL configured via Drizzle ORM
- **ORM**: Drizzle ORM with TypeScript schema definitions
- **Migrations**: Drizzle Kit for database schema management
- **In-Memory Storage**: Fallback memory storage implementation for development/testing
- **Session Management**: Quiz sessions stored with unique IDs and progress tracking

## Database Schema
- **Quiz Sessions**: Store session ID, questions array, user answers, score, and completion status
- **Questions**: Store question content, category, difficulty, options, and correct answers
- **User Answers**: Track selected answers, correctness, and time spent per question

## API Structure
- `POST /api/quiz/start` - Initialize new quiz session with 10 questions from Open Trivia DB
- `GET /api/quiz/:sessionId` - Retrieve quiz session data and progress
- `POST /api/quiz/:sessionId/answer` - Submit answer for a specific question
- `POST /api/quiz/:sessionId/complete` - Mark quiz as completed and calculate final score

## Authentication and Authorization
- No authentication system implemented - quiz sessions are publicly accessible via session ID
- Session-based access control using randomly generated UUIDs
- Client-side session management through URL parameters

# External Dependencies

## Third-Party APIs
- **Open Trivia Database API**: Provides trivia questions with categories, difficulty levels, and multiple choice answers
- **Endpoint**: `https://opentdb.com/api.php?amount=10&type=multiple`
- **Data Format**: JSON responses with HTML entity encoding that requires decoding

## Database Services
- **Neon Database**: Serverless PostgreSQL database service
- **Connection**: Via `@neondatabase/serverless` driver with connection pooling

## Development Tools
- **Replit Integration**: Cartographer plugin for development environment integration
- **Vite Plugins**: Runtime error overlay for better development experience
- **Build Tools**: ESBuild for server bundling, Vite for client bundling

## UI and Styling Libraries
- **Component System**: Extensive Radix UI primitive components for accessibility
- **Icons**: Lucide React for consistent iconography
- **Animation**: Class Variance Authority for component variant management
- **Utilities**: clsx and tailwind-merge for conditional styling

## Form and Validation
- **React Hook Form**: Form state management and validation
- **Zod**: Runtime type checking and schema validation
- **Drizzle Zod**: Integration between Drizzle ORM and Zod schemas