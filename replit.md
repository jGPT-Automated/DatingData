# HingeSight

## Overview

A privacy-first dating analytics mobile web app. Users upload their Hinge data export (`matches.json`) to get AI-powered insights about their dating patterns. All data processing is done client-side — no user data is stored server-side.

## User Preferences

- Simple, everyday language in responses
- High bar for design quality and consistency
- Mobile-first, premium aesthetic (polished, App Store-ready)
- Both men and women should feel at home in the app

## Brand

**Name**: HingeSight  
**Aesthetic**: Deep navy-charcoal dark mode (`hsl(225, 15%, 8%)`), terracotta accent (`hsl(12, 52%, 62%)`), Inter font, generous whitespace.  
**Logo**: Eye shape with sparkle mark — "see your dating patterns"  
**Voice**: Smart but warm, honest but not harsh, data-driven but human.

### Design Tokens

```css
--background: hsl(225, 15%, 8%)       /* Deep navy-charcoal */
--card: hsl(225, 12%, 11%)             /* Card surfaces */
--primary: hsl(12, 52%, 62%)           /* Terracotta accent */
--foreground: hsl(220, 15%, 93%)       /* Primary text */
--muted-foreground: hsl(225, 8%, 54%) /* Secondary text */
--border: hsl(225, 10%, 19%)           /* Borders */
```

## Architecture

### Frontend
- React 18 + TypeScript + Vite
- Tailwind CSS with custom brand tokens in `client/src/index.css`
- shadcn/ui components (Radix primitives)
- Wouter for routing
- Local Storage API for all Hinge data (privacy-first)
- Bottom tab navigation: Overview, Conversations, Coach, Account
- iOS-optimized: `dvh` units for keyboard handling, `env(safe-area-inset-*)` for notch

### Backend (minimal)
- Node.js + Express
- TypeScript ES modules
- Replit Auth (OpenID Connect)
- PostgreSQL + Drizzle ORM (sessions and subscription state only)
- No user dating data stored server-side

### Key Files
| File | Purpose |
|---|---|
| `client/src/pages/landing.tsx` | Marketing landing page (pre-auth) |
| `client/src/pages/overview.tsx` | Main dashboard + data upload |
| `client/src/pages/conversations.tsx` | Conversation browser |
| `client/src/pages/insights.tsx` | AI Dating Coach chat |
| `client/src/pages/account.tsx` | Profile & data management |
| `client/src/pages/auth.tsx` | Sign in / sign up screen |
| `client/src/lib/hingeDataProcessor.ts` | Core analytics engine |
| `client/src/lib/localDataStorage.ts` | Browser data persistence |
| `client/src/index.css` | Brand design system tokens |
| `client/src/App.tsx` | Router + bottom navigation |
| `server/routes.ts` | API endpoints |
| `shared/schema.ts` | Drizzle schema + Zod types |
| `docs/PRD.md` | Product Requirements |
| `docs/BRAND.md` | Brand guide |

## External Integrations

| Service | Purpose | Required |
|---|---|---|
| Replit Auth | User login | Yes |
| Google Gemini | AI Dating Coach | Optional |
| Stripe | Premium subscriptions ($9.99/mo) | Optional |
| PostgreSQL (Neon) | Session + subscription state | Yes |

## API Endpoints

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/api/user` | Required | Current user + subscription status |
| POST | `/api/upload-hinge-data` | Required | Upload Hinge data to server (legacy) |
| GET | `/api/hinge-data` | Required | Get stored Hinge data (legacy) |
| POST | `/api/ai-chat` | Required | AI coaching chat |
| POST | `/api/ai-insights` | Required | Generate AI insight |
| POST | `/api/get-or-create-subscription` | Required | Stripe subscription |
| POST | `/api/waitlist` | Public | Email waitlist signup |
| POST | `/api/webhooks/stripe` | Public | Stripe webhook handler |

## Freemium Model

- **Free**: Basic stats, first 3 conversations
- **Premium ($9.99/mo)**: All conversations, AI Coach, advanced analytics

## Development Notes

- Run `npm run dev` to start both Express server and Vite dev server (port 5000)
- All Hinge data processing is in `client/src/lib/hingeDataProcessor.ts`
- Dark mode is the default (`:root` CSS variables set dark theme)
- 8-point grid spacing system throughout
- Minimum touch targets: 44×44px on all interactive elements
- Coach page uses `100dvh` for proper iOS keyboard handling
- Safe area insets applied to bottom nav and input bars for notch/home indicator
