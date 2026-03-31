# Hinge Insights

**The analytics layer your dating life has been missing.**

A privacy-first mobile web app that transforms raw Hinge data exports into meaningful analytics, visual insights, and AI-powered coaching — all processed 100% in the user's browser.

---

## What it does

- Upload your `matches.json` from a Hinge data export
- Get clean visual analytics: match rate, conversation stats, who liked first
- Browse all your conversation threads with metadata
- Chat with an AI Dating Coach that knows your specific patterns
- Everything processed locally — no dating data ever sent to servers

---

## Tech Stack

### Frontend
- **React 18** + TypeScript
- **Vite** for development and builds
- **Tailwind CSS** with custom brand design system
- **shadcn/ui** components (Radix primitives)
- **Wouter** for client-side routing
- **Framer Motion** / custom CSS animations
- **Local Storage API** for privacy-first data persistence

### Backend (minimal)
- **Node.js** + Express.js
- **TypeScript** with ES modules
- **Replit Auth** (OpenID Connect)
- **PostgreSQL** + Drizzle ORM (sessions, subscription state)

### External Services
- **Google Gemini** — AI coaching (gemini-2.5-flash)
- **Stripe** — subscription billing ($9.99/mo premium)
- **Replit Auth** — user authentication

---

## Project Structure

```
├── client/                     # React frontend
│   ├── src/
│   │   ├── pages/              # App routes
│   │   │   ├── landing.tsx     # Marketing landing page (pre-auth)
│   │   │   ├── overview.tsx    # Dashboard / data upload
│   │   │   ├── conversations.tsx  # Conversation browser
│   │   │   ├── insights.tsx    # AI Dating Coach chat
│   │   │   ├── account.tsx     # Profile & data management
│   │   │   └── subscribe.tsx   # Stripe subscription
│   │   ├── components/         # Reusable UI components
│   │   │   ├── ui/             # shadcn components
│   │   │   ├── HingeDashboard.tsx
│   │   │   └── PaywallOverlay.tsx
│   │   ├── lib/
│   │   │   ├── hingeDataProcessor.ts  # Core analytics engine
│   │   │   ├── localDataStorage.ts    # Browser-side data layer
│   │   │   ├── queryClient.ts         # TanStack Query config
│   │   │   └── utils.ts
│   │   ├── hooks/
│   │   │   ├── useAuth.ts      # Auth state
│   │   │   └── use-toast.ts
│   │   ├── index.css           # Brand design system tokens
│   │   └── App.tsx             # Router + Bottom nav
│   └── index.html
├── server/
│   ├── routes.ts               # API endpoints
│   ├── storage.ts              # Storage interface (DB + in-memory)
│   ├── replitAuth.ts           # Replit Auth setup
│   ├── openai.ts               # OpenAI integration
│   ├── gemini.ts               # Gemini integration
│   ├── db.ts                   # Drizzle DB connection
│   └── index.ts                # Server entry point
├── shared/
│   └── schema.ts               # Drizzle schema + Zod types
├── docs/
│   ├── PRD.md                  # Product Requirements Document
│   ├── BRAND.md                # Brand guide (colors, type, voice)
│   └── COMPETITOR_RESEARCH.md  # Market analysis
└── README.md
```

---

## Design System

### Brand Direction
Free People warmth × Apple precision × Lululemon premium × Whole Foods organic feel.

### Color Tokens (Dark Mode — Default)
| Token | Value | Use |
|---|---|---|
| `--background` | `hsl(20, 10%, 7%)` | App background — warm charcoal |
| `--card` | `hsl(20, 8%, 11%)` | Cards, surfaces |
| `--primary` | `hsl(12, 50%, 60%)` | Terracotta — CTAs, active states |
| `--foreground` | `hsl(36, 15%, 93%)` | Primary text |
| `--muted-foreground` | `hsl(30, 8%, 52%)` | Secondary text |
| `--border` | `hsl(20, 7%, 18%)` | Dividers, card borders |

### Typography
**Inter** — premium, readable, system-quality.

### Spacing
8-point grid: 4, 8, 12, 16, 24, 32, 48, 64px.

---

## Environment Variables

```
# Required
SESSION_SECRET=your-session-secret
REPLIT_DOMAINS=your-domain.replit.dev
REPL_ID=your-repl-id

# Optional (for AI features)
GEMINI_API_KEY=your-gemini-key

# Optional (for payments)
STRIPE_SECRET_KEY=your-stripe-key
STRIPE_PRICE_ID=price_xxx
VITE_STRIPE_PUBLIC_KEY=pk_xxx
```

---

## Development

```bash
npm install
npm run dev
# App available at http://localhost:5000
```

---

## Privacy Architecture

```
Browser (User Device)           Our Servers
─────────────────────           ────────────────
• Hinge JSON upload      ──✗──► Never stored here
• HingeDataProcessor             
• LocalDataStorage               
• Analytics computation          
• Chart rendering                
                         ──✓──► Auth session only
                         ──✓──► Subscription status
                         ──✓──► AI chat (stats summary, not raw data)
```

---

## Freemium Model

| Feature | Free | Premium ($9.99/mo) |
|---|---|---|
| Basic stats overview | ✓ | ✓ |
| Who liked first | ✓ | ✓ |
| 3 conversation previews | ✓ | ✓ |
| All conversations | — | ✓ |
| AI Dating Coach | — | ✓ |
| Advanced analytics | — | ✓ |

---

## Docs

- [`docs/PRD.md`](docs/PRD.md) — Full product requirements
- [`docs/BRAND.md`](docs/BRAND.md) — Brand guide and design tokens
- [`docs/COMPETITOR_RESEARCH.md`](docs/COMPETITOR_RESEARCH.md) — Market analysis

---

## License

Proprietary. All rights reserved.
