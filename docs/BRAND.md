# Brand Guide
## Hinge Insights

**Version**: 1.0  
**Last Updated**: March 2026

---

## Brand Essence

**Positioning**: Where self-awareness meets modern dating.

**Feeling we evoke**: Calm confidence. Like you finally understand what's happening in your dating life — no anxiety, just clarity.

**Comps**: Free People (warmth, approachability) × Apple (clean precision) × Lululemon (premium wellness aesthetic) × Whole Foods (organic, trustworthy)

**Anti-comps**: Tinder (gamey, cheap), Bumble (corporate pink), generic SaaS dashboards (cold, clinical)

---

## Voice & Tone

### Brand Voice
- **Smart** but not nerdy
- **Warm** but not fluffy
- **Honest** but not harsh
- **Encouraging** but not cheerleader-y

### Writing Principles
1. **Plain language always**. Never say "analytics dashboard" when "your stats" works.
2. **Privacy is a feature, not a disclaimer**. Lead with it positively.
3. **Data with humanity**. Numbers tell stories. Frame stats in human terms.
4. **Gender-neutral**. "You" and "your match" — never assume pronouns or orientation.
5. **Action-oriented**. Every insight should point toward something actionable.

### Tone by Context
| Context | Tone | Example |
|---|---|---|
| Onboarding | Warm, reassuring | "Your data stays here. On your device. Always." |
| Dashboard stats | Matter-of-fact, curious | "You initiated 67% of conversations. Interesting." |
| AI coach | Thoughtful, coach-like | "Based on your patterns, your openers get responses about 40% of the time. Let's look at what's working." |
| Paywall | Confident, not pushy | "Unlock the full picture." |
| Error states | Human, constructive | "That file doesn't look right. Make sure you're uploading matches.json from your Hinge export." |

---

## Color System

### Light Mode (Primary)

| Token | Value | Usage |
|---|---|---|
| Background | `hsl(36, 20%, 97%)` | App background — warm cream |
| Surface | `hsl(0, 0%, 100%)` | Cards, modals |
| Surface Raised | `hsl(36, 15%, 95%)` | Elevated cards, input backgrounds |
| Text Primary | `hsl(20, 15%, 10%)` | Headlines, primary text |
| Text Secondary | `hsl(20, 8%, 40%)` | Body text, descriptions |
| Text Muted | `hsl(20, 5%, 60%)` | Timestamps, secondary labels |
| Border | `hsl(30, 10%, 88%)` | Subtle dividers |
| Accent (Primary) | `hsl(12, 50%, 60%)` | CTAs, active states — terracotta |
| Accent Foreground | `hsl(0, 0%, 100%)` | Text on accent backgrounds |

### Dark Mode

| Token | Value | Usage |
|---|---|---|
| Background | `hsl(20, 10%, 7%)` | Rich warm dark — not cold slate |
| Surface | `hsl(20, 8%, 11%)` | Cards, modals |
| Surface Raised | `hsl(20, 7%, 15%)` | Elevated elements |
| Text Primary | `hsl(36, 15%, 93%)` | Main text |
| Text Secondary | `hsl(30, 8%, 60%)` | Secondary text |
| Text Muted | `hsl(30, 5%, 40%)` | Muted labels |
| Border | `hsl(20, 7%, 18%)` | Subtle borders |
| Accent (Primary) | `hsl(12, 55%, 62%)` | CTAs — same terracotta, slightly brighter |

### Accent Palette

| Name | HSL | Use |
|---|---|---|
| Terracotta | `hsl(12, 50%, 60%)` | Primary CTA, active nav |
| Terracotta Light | `hsl(12, 50%, 92%)` | Chip backgrounds, subtle highlights |
| Terracotta Dark | `hsl(12, 50%, 45%)` | Hover states |
| Sage | `hsl(140, 20%, 55%)` | Success states, positive metrics |
| Sage Light | `hsl(140, 20%, 90%)` | Success badges |
| Amber | `hsl(38, 80%, 58%)` | Warning, interesting stat callouts |
| Amber Light | `hsl(38, 80%, 93%)` | Warning chip backgrounds |

---

## Typography

### Typeface
**Primary**: Inter (system fallback: -apple-system, BlinkMacSystemFont, sans-serif)

Rationale: Inter is clean, modern, highly legible at small sizes, and reads as "premium without being pretentious." Used by Linear, Vercel, and Apple-adjacent products.

### Type Scale

| Role | Size | Weight | Line Height |
|---|---|---|---|
| Display | 32–40px | 700 | 1.1 |
| H1 | 28px | 700 | 1.2 |
| H2 | 22px | 600 | 1.3 |
| H3 | 18px | 600 | 1.4 |
| Body Large | 16px | 400 | 1.6 |
| Body | 14px | 400 | 1.5 |
| Caption | 12px | 400 | 1.4 |
| Label | 11px | 500 (caps) | 1.3 |

### Monospace Numbers
Use `font-variant-numeric: tabular-nums` for all stat displays. Numbers should never jump around.

---

## Spacing System

All spacing follows an 8-point grid.

| Token | Value | Use |
|---|---|---|
| xs | 4px | Tight internal padding, icon gaps |
| sm | 8px | Between related elements |
| md | 16px | Standard spacing, card padding |
| lg | 24px | Section separators |
| xl | 32px | Large gaps between sections |
| 2xl | 48px | Page-level padding tops |
| 3xl | 64px | Hero spacing |

---

## Component Principles

### Cards
- Background: `surface` token
- Border: Subtle or none (rely on shadow instead)
- Shadow: `0 1px 3px rgba(0,0,0,0.06), 0 4px 12px rgba(0,0,0,0.04)`
- Radius: `16px` (rounded-2xl)
- Padding: `20–24px`

### Buttons
- Primary: Terracotta background, white text, `16px` radius
- Secondary: Transparent with border, text in primary color
- Ghost: No border, text only
- Minimum height: `44px` (accessibility requirement)
- Font weight: 500–600

### Bottom Navigation
- Background: Surface token (dark: warm dark, light: white)
- Active icon: Terracotta
- Inactive icon: Text Muted
- Active label: Terracotta, weight 600
- Inactive label: Text Muted, weight 400
- Height: `64px` total including safe area

### Stat Cards
- Use subtle gradient backgrounds in the accent palette (very low saturation)
- Number: 28–32px, weight 700, tabular nums
- Label: 12px, Text Muted
- No heavy drop shadows — clean and flat

### Charts
- Primary color: Terracotta
- Secondary: Sage
- Tertiary: Amber
- Background: Transparent (inherit surface)
- No grid lines — or very subtle if needed
- Tooltips: Surface card style with proper shadows

---

## Iconography

**Library**: Lucide React

**Style**: Line icons, 20–24px in context, 16px in tight spaces.

**Weight**: Default stroke (1.5px). Do not mix stroke widths.

**Color**: Inherit from text color, or use accent for emphasis.

**Never**: Mix icon libraries. One library, one weight, consistent sizing.

---

## Motion & Animation

### Principles
- **Purposeful**: Every animation should communicate something (state change, hierarchy, feedback)
- **Fast**: 200–300ms for micro-interactions, 350–450ms for page transitions
- **Natural**: Use easing (ease-out for entries, ease-in for exits)

### Standard Timings
| Type | Duration | Easing |
|---|---|---|
| Micro (tap feedback) | 100ms | ease-out |
| Card hover | 150ms | ease-out |
| Slide up (modal) | 280ms | cubic-bezier(0.32, 0, 0.67, 0) |
| Fade in (page) | 300ms | ease-out |
| Loading pulse | 1.5s | ease-in-out infinite |

---

## Logo & App Icon

**Current**: Heart icon (Lucide) in a rounded square, terracotta gradient.

**Usage Rules**:
- Never distort or recolor outside brand palette
- Minimum display size: 24×24px
- Always use on backgrounds with sufficient contrast

---

## App Naming

**Full name**: Hinge Insights
**Short form**: Insights (in-app, once context is established)
**Never**: InsightEdge (old name, inconsistent), "Hinge Analytics" (generic)

---

## Anti-Patterns

### Design
- ❌ Cold blue/purple gradients (feels generic SaaS)
- ❌ Heavy dark overlays on cards (feels dated)
- ❌ Too many accent colors on one screen
- ❌ Cramped spacing — generous whitespace is a feature
- ❌ Decorative illustrations that don't serve the content

### Copy
- ❌ "Leverage your data insights synergies" — just say what it does
- ❌ Gendered language or assumptions
- ❌ Scare copy around privacy ("Don't worry, we won't sell your data") — frame positively
- ❌ Urgency patterns ("Limited time offer!") — we're premium, not desperate
