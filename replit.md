# Overview

ProjectorPro is a professional video projection application built with React and Express, optimized for mobile devices and web browsers. The system enables users to upload and play videos through a responsive web interface while providing remote control capabilities via WebSocket connections. Key features include user authentication, customizable light overlays for video highlighting, real-time command execution, projector on/off controls, comprehensive logging, and mobile app download options. The application is designed to work as a Progressive Web App (PWA) on Android and iOS devices.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client-side application is built using React with TypeScript and Vite as the build tool. The UI leverages shadcn/ui components with Radix UI primitives for consistent design patterns. The application uses a single-page architecture with screen-based navigation managed through React state, switching between splash, authentication, dashboard, video player, overlay settings, tutorial, and end screens.

State management is handled through React Context for authentication and React hooks for component-level state. TanStack Query manages server state and caching for API requests. The styling system uses Tailwind CSS with custom CSS variables for theming, implementing a dark color scheme with gradient accents. The application is designed as a Progressive Web App (PWA) with mobile-first responsive design, touch-friendly interfaces, and app-like behavior on mobile devices.

New features include:
- Projector on/off control with visual status indicators
- Comprehensive command logging and system status monitoring
- Mobile app download sections with security notices
- Enhanced error handling for video playback and network issues
- Real-time WebSocket command processing and display

## Backend Architecture
The server is built with Express.js using TypeScript and follows a modular route-based architecture. The application implements a hybrid storage pattern with an in-memory storage class that can be extended with database implementations. Session-based authentication uses HTTP-only cookies for security.

WebSocket integration provides real-time communication for remote control commands including play, pause, stop, light overlay on/off functionality. The server includes request logging middleware and error handling for API endpoints.

## Data Storage Solutions
The application uses Drizzle ORM with PostgreSQL as the primary database solution, configured for Neon Database serverless hosting. The schema includes users, sessions, and overlay settings tables with proper relationships and constraints.

A fallback in-memory storage implementation is provided for development and testing scenarios. Session management includes automatic expiration and cleanup mechanisms.

## Authentication and Authorization
Session-based authentication system with bcrypt password hashing for security. User signup includes password confirmation validation and duplicate username prevention. Session tokens are stored as HTTP-only cookies with appropriate security flags for production environments.

The authentication context provides application-wide user state management with automatic session restoration on page load.

## API Design
RESTful API design with consistent error handling and response formatting. Authentication endpoints handle signup, login, logout, and user session validation. Overlay settings endpoints provide CRUD operations for user-specific configuration.

Request/response logging middleware provides development debugging capabilities with automatic truncation for readability.

# External Dependencies

- **Database**: Neon Database (PostgreSQL serverless) with Drizzle ORM for database operations and migrations
- **UI Components**: Radix UI primitives for accessible component foundations
- **Styling**: Tailwind CSS for utility-first styling approach  
- **State Management**: TanStack Query for server state management and caching
- **Real-time Communication**: WebSocket API for remote control functionality
- **Authentication**: bcrypt for password hashing and security
- **Build Tools**: Vite for development server and production builds
- **Development**: Replit-specific plugins for enhanced development experience in the Replit environment