# replit.md

## Overview

This is a full-stack web application built with React frontend and Express backend that implements an AI-powered educational chatbot. The application allows GTTC students to register with @gttc.gov.in emails, login, and have conversations with an AI assistant that helps with educational topics, academic questions, and GTTC-specific matters. Users can upload documents to enhance the knowledge base and provide feedback on AI responses.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for client-side routing
- **Form Handling**: React Hook Form with Zod validation

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Authentication**: Express sessions with PostgreSQL session store
- **File Upload**: Multer middleware for handling document uploads
- **API Integration**: OpenAI API for AI chat responses
- **Password Security**: bcrypt for password hashing

### Database Design
- **PostgreSQL** database with the following main entities:
  - Users (authentication and profile data)
  - Chats (conversation sessions)
  - Messages (individual chat messages)
  - Documents (uploaded files for knowledge enhancement)
  - Feedback (user ratings and comments on AI responses)
  - Sessions (authentication session storage)

### Authentication & Authorization
- **Session-based authentication** using express-session
- **PostgreSQL session store** for persistent sessions
- **Password hashing** with bcrypt
- **Route protection** middleware for authenticated endpoints
- **Admin role support** for enhanced permissions

### AI Integration
- **Google Gemini 2.5 Flash** integration for generating responses
- **Custom knowledge base** with GTTC (Government Tool Room and Training Centre) specific information
- **Context-aware responses** using chat history and uploaded documents
- **Smart document processing** for enhancing AI knowledge base with relevance scoring
- **Flexible educational content filtering** that accepts education-related queries, GTTC-specific questions, and document questions
- **Intelligent document search** that matches user queries with uploaded content

### File Handling
- **Document upload** system supporting multiple file types
- **File metadata storage** in database
- **Content extraction** for AI context enhancement

### Development Tools
- **Build System**: Vite for fast development and optimized production builds
- **Code Quality**: TypeScript for type safety across the full stack
- **Database Migrations**: Drizzle Kit for schema management
- **Development Experience**: Hot module replacement and error overlays

## External Dependencies

### Core Framework Dependencies
- **React 18** - Frontend framework
- **Express.js** - Backend web framework
- **TypeScript** - Type safety across the stack
- **Vite** - Build tool and development server

### UI and Styling
- **Tailwind CSS** - Utility-first CSS framework
- **Radix UI** - Unstyled, accessible UI primitives
- **shadcn/ui** - Pre-built component library
- **Lucide React** - Icon library

### Database and ORM
- **Drizzle ORM** - Type-safe SQL ORM
- **Neon Database** - Serverless PostgreSQL provider
- **connect-pg-simple** - PostgreSQL session store

### Authentication and Security
- **express-session** - Session middleware
- **bcrypt** - Password hashing library

### AI and External APIs
- **Google Gemini** - AI/ML API for chat completions
- **Gemini 2.5 Flash model** - Latest Google language model

### State Management and Data Fetching
- **TanStack Query** - Server state management
- **React Hook Form** - Form state management
- **Zod** - Runtime type validation

### File Handling
- **Multer** - File upload middleware

### Development Tools
- **tsx** - TypeScript execution for Node.js
- **esbuild** - Fast JavaScript bundler
- **@replit/vite-plugin-runtime-error-modal** - Development error handling