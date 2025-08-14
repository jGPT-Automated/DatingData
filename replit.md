# Hinge Dating Analytics App

## Overview

A full-stack dating analytics application that helps users understand their Hinge dating patterns through AI-powered insights. Users can upload their Hinge data to get detailed analytics on their dating performance, conversation patterns, and receive personalized recommendations to improve their dating success rate.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript and Vite for fast development and building
- **UI Library**: Radix UI components with shadcn/ui for consistent, accessible design system
- **Styling**: Tailwind CSS with custom theme variables supporting light/dark mode
- **State Management**: TanStack Query for server state management and API caching
- **Routing**: Wouter for lightweight client-side routing
- **Mobile-First Design**: Responsive layout optimized for mobile devices with bottom navigation

### Backend Architecture
- **Runtime**: Node.js with Express.js server framework
- **Language**: TypeScript with ES modules for modern JavaScript features
- **API Design**: RESTful endpoints with JSON request/response format
- **Authentication**: Replit Auth integration with OpenID Connect (OIDC) for secure user management
- **Session Management**: Express sessions with PostgreSQL session store for persistence

### Data Processing
- **Hinge Data Parser**: Custom HingeDataProcessor class for analyzing uploaded JSON data
- **Analytics Engine**: Processes dating metrics including match rates, conversation patterns, and success statistics
- **Real-time Insights**: Statistical analysis of user dating behavior patterns

### Payment System
- **Payment Processor**: Stripe integration for subscription management
- **Subscription Model**: Freemium model with limited features for free users and full analytics for premium subscribers
- **Webhook Handling**: Stripe webhooks for subscription status updates

## External Dependencies

### Database
- **Primary Database**: PostgreSQL via Neon serverless for scalable data storage
- **ORM**: Drizzle ORM with TypeScript-first schema definitions
- **Session Storage**: PostgreSQL-backed session store for user authentication persistence

### Authentication
- **Provider**: Replit Auth with OpenID Connect protocol
- **Session Management**: Express sessions with PostgreSQL persistence
- **Security**: HTTP-only cookies with secure settings for production

### AI Services
- **AI Provider**: Google Gemini AI for generating personalized dating insights
- **Use Case**: Analyzes user data to provide actionable dating advice and pattern recognition
- **Integration**: Custom API wrapper for processing user questions about their dating data

### Payment Processing
- **Service**: Stripe for subscription billing and payment processing
- **Features**: Recurring subscriptions, customer management, and webhook event handling
- **Client Integration**: Stripe Elements for secure payment form handling

### External APIs
- **Gemini AI API**: For generating AI-powered dating insights and recommendations
- **Stripe API**: For payment processing, subscription management, and customer lifecycle
- **Replit Auth API**: For user authentication and profile management

### Development Tools
- **Build Tool**: Vite with React plugin for fast development and optimized production builds
- **Type Checking**: TypeScript with strict mode for enhanced code quality
- **Database Migrations**: Drizzle Kit for schema migrations and database management
- **Error Handling**: Replit-specific error overlay for development debugging