# Hinge Dating Analytics - Privacy-First PWA

A cutting-edge privacy-focused dating analytics platform that transforms raw Hinge data into actionable insights. **Your data never leaves your device** - all processing happens locally in your browser.

## 🔐 Privacy-First Architecture

- **Zero Server Data Storage**: All Hinge data processing happens entirely in your browser
- **Local-Only Analytics**: Data stored in browser localStorage, never transmitted to servers
- **Complete Data Control**: Delete your data anytime with a single click
- **Transparent Processing**: See exactly what happens to your data at every step

## ✨ Key Features

- **Mobile-First Design**: Responsive interface optimized for all devices
- **Comprehensive Analytics**: Match rates, conversation patterns, success metrics
- **AI-Powered Insights**: Get personalized dating advice based on your data
- **Freemium Model**: Basic analytics free, premium insights available
- **Progressive Web App**: Install on any device for native app experience

## 🚀 Tech Stack

### Frontend
- **React 18** with TypeScript for type-safe development
- **Vite** for lightning-fast development and optimized builds
- **Tailwind CSS** with custom theme for modern styling
- **shadcn/ui** components for consistent, accessible design
- **Wouter** for lightweight client-side routing
- **Local Storage API** for privacy-focused data persistence

### Backend (Minimal)
- **Node.js** with Express.js (authentication only)
- **TypeScript** with ES modules
- **Replit Auth** with OpenID Connect for secure login
- **Memory Sessions** (no database required)

### External Services
- **OpenAI API** for AI-powered dating insights
- **Stripe** for subscription management
- **Replit Auth** for user authentication

## 🏗️ Architecture Overview

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Browser UI    │    │  Local Storage   │    │  Auth Server    │
│                 │    │                  │    │                 │
│ • React Pages   │◄──►│ • Hinge Data     │    │ • Login/Logout  │
│ • Data Upload   │    │ • Analytics      │    │ • Session Mgmt  │
│ • Analytics     │    │ • User Settings  │    │ • No User Data  │
│ • AI Chat       │    │                  │    │                 │
└─────────────────┘    └──────────────────┘    └─────────────────┘
```

## 📱 User Experience Flow

1. **Authentication**: Secure login via Replit Auth (no data access)
2. **Data Upload**: Upload Hinge JSON export (processed locally)
3. **Local Processing**: Browser analyzes data using custom algorithms
4. **Analytics Dashboard**: View insights across Overview, Conversations, Insights
5. **AI Chat**: Get personalized advice (requires OpenAI API key)
6. **Premium Upgrade**: Unlock advanced features via Stripe

## 🛠️ Getting Started for Developers

### Prerequisites
- Node.js 18+ installed
- Replit account (for authentication)
- OpenAI API key (for AI features)
- Stripe account (for payments, optional)

### Environment Setup

1. **Clone and install dependencies:**
```bash
git clone <repository-url>
cd hinge-analytics
npm install
```

2. **Set up environment secrets** in Replit:
```
REPLIT_DOMAINS=your-replit-domain.replit.dev
REPL_ID=your-repl-id
SESSION_SECRET=your-session-secret
OPENAI_API_KEY=your-openai-key
STRIPE_SECRET_KEY=your-stripe-key (optional)
VITE_STRIPE_PUBLIC_KEY=your-stripe-public-key (optional)
```

3. **Start development server:**
```bash
npm run dev
```

The app will be available at `http://localhost:5000`

### Project Structure

```
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Main application pages
│   │   ├── lib/           # Utilities and helpers
│   │   ├── hooks/         # Custom React hooks
│   │   └── App.tsx        # Main app component
├── server/                 # Backend Express server
│   ├── routes.ts          # API routes (auth only)
│   ├── replitAuth.ts      # Authentication setup
│   └── index.ts           # Server entry point
├── shared/                # Shared types and schemas
└── README.md
```

## 🔧 Key Implementation Details

### Privacy-First Data Storage

The app uses a custom `LocalDataStorage` class that:
- Stores all user data in browser localStorage
- Processes Hinge JSON exports entirely client-side
- Never sends personal data to external servers
- Provides easy data deletion and export

### Mobile-First Design

- Bottom navigation for easy thumb access
- Responsive layouts that adapt to screen size
- Touch-friendly interaction patterns
- PWA capabilities for native app feel

### Authentication Flow

- Uses Replit Auth with OpenID Connect
- Minimal server-side user data (ID, email only)
- Session management with memory store
- No personal dating data stored server-side

## 📊 Data Processing

The app processes Hinge export files to extract:

### Basic Analytics (Free)
- Total matches and conversations
- Match-to-conversation conversion rate
- Basic demographic breakdowns
- Limited conversation previews (3 shown)

### Premium Analytics
- Detailed conversation analysis
- AI-powered insights and recommendations
- Advanced demographic filters
- Full conversation history access
- Success pattern analysis

## 🚀 Deployment

The app is designed for Replit deployment:

1. **Development**: Runs locally with hot reloading
2. **Staging**: Deploy to Replit for testing
3. **Production**: Use Replit Deployments for scaling

### Performance Optimizations
- Vite for fast builds and HMR
- Lazy loading for code splitting
- Local data processing (no API delays)
- Service worker for offline capabilities

## 🔐 Security & Privacy

- **Client-Side Processing**: No personal data sent to servers
- **Secure Authentication**: OpenID Connect with Replit
- **Session Security**: HTTP-only cookies with secure flags
- **Data Transparency**: Clear privacy messaging throughout app
- **User Control**: Easy data deletion and export

## 🛣️ Roadmap

- **Enhanced AI Features**: More sophisticated conversation analysis
- **Social Features**: Anonymous benchmarking against other users
- **Export Capabilities**: PDF reports and data portability
- **Advanced Filtering**: Date ranges, custom segments
- **Notification System**: Insights reminders and updates

## 🤝 Contributing

This is a privacy-focused project. When contributing:

1. **Maintain Privacy-First Approach**: Never add server-side data storage
2. **Mobile-First Design**: Test on mobile devices first
3. **Performance Focused**: Keep bundle size minimal
4. **Accessible**: Follow WCAG guidelines for accessibility
5. **Type-Safe**: Use TypeScript throughout

## 📝 License

This project is proprietary. All rights reserved.

---

**"Your dating data, your insights, your privacy."** 🔒