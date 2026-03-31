# Product Requirements Document
## Hinge Insights — AI-Powered Dating Analytics

**Version**: 1.0  
**Status**: Active Development  
**Last Updated**: March 2026

---

## 1. Product Vision

**One-liner**: The Spotify Wrapped for your dating life — private, beautiful, and actually useful.

**Mission**: Help people understand their dating patterns and become better at connecting, without compromising their privacy.

**What it is**: A privacy-first mobile web app that transforms raw Hinge data exports into meaningful analytics, visual insights, and AI-powered coaching — all processed 100% in the user's browser.

**Who it's for**: Anyone actively dating on Hinge who wants to understand what's working, what isn't, and why — without hiring a dating coach or staring at a spreadsheet.

---

## 2. Problem Statement

Modern dating apps are designed to keep users swiping, not succeeding. Hinge gives users their data but buries it in a raw JSON file with zero interpretation. Users have no idea:
- How many people are actually reading their messages vs ghosting them
- Whether they initiate too much or too little
- What their actual match-to-conversation conversion rate looks like
- Which conversations go furthest and why

The result is users who feel confused, discouraged, and powerless — spending hours on apps with no strategic understanding of their own behavior.

---

## 3. Solution

Hinge Insights ingests the user's Hinge data export and surfaces:

1. **Key metrics**: Matches, conversations, success rate, message averages
2. **Pattern analysis**: Who initiates, conversation length distribution, response rates
3. **Conversation deep dives**: Read actual message threads in a clean UI
4. **AI Dating Coach**: Chat with an AI that has context about your specific data

All of this happens locally in the browser. No data ever reaches a server. Privacy is the founding principle, not an afterthought.

---

## 4. Target Users

### Primary: The Strategic Dater (25–34)
- Has been on Hinge for 3+ months
- Curious about data and self-improvement
- Frustrated with inconsistent results
- Would describe themselves as thoughtful or analytical

### Secondary: The Casual Curious (22–28)
- Just wants to see their stats for fun (Spotify Wrapped psychology)
- May upgrade if the free tier hooks them
- Drives word-of-mouth through shareability

### Tertiary: The Power User (28–38)
- Heavy app user, wants every possible optimization lever
- Most likely to pay for premium and advocate to friends

**Gender split target**: 50/50. Both men and women struggle with dating app clarity. The design and messaging must resonate with both equally.

---

## 5. Core Features

### 5.1 Data Upload (Free)
- Drag/drop or select `matches.json` from Hinge export
- Client-side processing only — no server transmission
- Progress indicator during processing
- Clear instructions for getting the export

### 5.2 Overview Dashboard (Free)
- Total matches, conversations, messages
- Success rate (match → conversation)
- Who liked first breakdown
- Visual charts (pie, bar)

### 5.3 Conversation Browser (Freemium)
- Free: First 3 conversations
- Premium: All conversations
- Full message thread view
- Conversation metadata (duration, message count, last date)

### 5.4 AI Dating Coach (Premium)
- Chat interface powered by Gemini AI
- Context-aware: AI knows your actual data
- Actionable advice on patterns, openers, conversions
- Quick-prompt suggestions for common questions

### 5.5 Account & Data Management (Free)
- Profile info
- Upload / update data
- Delete data (one-click, immediate)
- Privacy explanation

---

## 6. Freemium Model

| Feature | Free | Premium ($9.99/mo) |
|---|---|---|
| Basic stats overview | ✓ | ✓ |
| Who liked first | ✓ | ✓ |
| 3 conversation previews | ✓ | ✓ |
| All conversations | — | ✓ |
| AI Dating Coach | — | ✓ |
| Advanced analytics | — | ✓ |
| Profile optimization tips | — | ✓ |

**Rationale**: The free tier must be genuinely valuable and shareable. The premium tier adds real depth and AI-powered coaching that requires compute cost coverage.

---

## 7. Privacy & Trust Architecture

This is the core brand differentiator. Every product decision should reinforce it.

- All Hinge data processed in-browser via `HingeDataProcessor`
- `LocalDataStorage` persists data in `localStorage` only
- Server only handles: authentication session, premium status
- No personal conversation data ever sent to our servers
- One-click data deletion at all times
- Clear, plain-English privacy messaging throughout

**AI Exception**: When using the AI Coach, a summary of the user's stats is sent to the Gemini API. This is disclosed clearly before first use.

---

## 8. Technical Requirements

### Platform
- Progressive Web App (PWA) — installable on iOS, Android, desktop
- Target: Mobile-first, responsive to all screen sizes
- Offline capability for previously loaded data

### Performance
- Initial load < 3 seconds on mobile 4G
- Data processing < 2 seconds for typical JSON files
- Smooth 60fps animations

### Compatibility
- iOS Safari 15+
- Android Chrome 90+
- Desktop Chrome, Firefox, Safari (current - 1)

### Accessibility
- WCAG 2.1 AA compliance
- 44px minimum touch targets
- Sufficient color contrast ratios
- Screen reader support for core flows

---

## 9. Design Requirements

### Brand Aesthetic
- Premium and warm — Free People meets Apple
- Clean and breathable — Lululemon-level whitespace
- Organic and earthy — Whole Foods color warmth
- Both genders must feel at home

### Design Tokens
- **Primary accent**: Terracotta/dusty rose (warm, not harsh pink)
- **Background**: Warm cream/off-white (not clinical white)
- **Dark mode**: Rich warm charcoal (not cold slate)
- **Typography**: Inter or equivalent premium sans-serif
- **Radius**: Generous rounded corners (12–16px)

### Navigation
- Bottom tab bar (mobile native pattern)
- 4 tabs: Overview, Conversations, Coach (Insights), Account
- Active state clear but not garish

---

## 10. Success Metrics

### Launch KPIs (0–3 months)
- 500 waitlist signups before launch
- 100 DAU within first 2 weeks
- 15% free-to-premium conversion rate
- < 5% 1-day churn (users who upload data and don't return)

### Growth KPIs (3–12 months)
- 5,000 MAU
- 20% month-over-month growth
- 4.5+ average review rating
- NPS > 50

### Product Health
- Avg session duration > 4 minutes
- 60%+ of users view AI insights tab
- 30-day retention > 35%

---

## 11. Roadmap

### Phase 1 — Foundation (Current)
- [x] Core analytics engine
- [x] Freemium model with Stripe
- [x] AI chat (Gemini)
- [x] PWA capabilities
- [ ] Design overhaul (in progress)
- [ ] Marketing landing page

### Phase 2 — Growth (Q2 2026)
- [ ] Anonymous benchmarking (how do your stats compare?)
- [ ] Weekly insight emails/notifications
- [ ] Photo analysis (which profile photos get more likes)
- [ ] Export reports (PDF/CSV)

### Phase 3 — Expansion (Q3–Q4 2026)
- [ ] Bumble and Tinder data support
- [ ] Native iOS/Android app (React Native)
- [ ] Social sharing (Spotify Wrapped-style cards)
- [ ] Team/couples mode (accountability partners)

---

## 12. Out of Scope

- Matching users with each other
- Storing conversation data on servers
- Real-time Hinge integration (no official API exists)
- Dating advice content not derived from user data
