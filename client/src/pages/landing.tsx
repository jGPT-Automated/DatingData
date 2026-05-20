import { useState } from "react";
import {
  BarChart2,
  MessageCircle,
  Sparkles,
  Shield,
  Heart,
  ArrowRight,
  Check,
  Star,
  TrendingUp,
  Lock,
  Smartphone,
} from "lucide-react";

const FEATURES = [
  {
    icon: BarChart2,
    title: "Match analytics",
    desc: "See your total matches, conversation rates, and success metrics in a clean visual dashboard.",
    color: "hsl(12, 50%, 60%)",
    bg: "hsla(12, 50%, 60%, 0.1)",
  },
  {
    icon: MessageCircle,
    title: "Conversation deep dives",
    desc: "Browse every conversation with context — duration, message count, and who initiated.",
    color: "hsl(140, 22%, 52%)",
    bg: "hsla(140, 22%, 52%, 0.1)",
  },
  {
    icon: Sparkles,
    title: "AI Dating Coach",
    desc: "Chat with an AI that actually knows your data. Get real, personalized advice — not generic tips.",
    color: "hsl(38, 78%, 56%)",
    bg: "hsla(38, 78%, 56%, 0.1)",
  },
  {
    icon: Shield,
    title: "100% private",
    desc: "All processing happens in your browser. Your dating data never touches our servers.",
    color: "hsl(200, 45%, 55%)",
    bg: "hsla(200, 45%, 55%, 0.1)",
  },
];

const STEPS = [
  {
    num: "01",
    title: "Export your Hinge data",
    desc: "Go to Hinge Settings → Account → Download My Data. You'll get an email with a ZIP file.",
  },
  {
    num: "02",
    title: "Upload your matches.json",
    desc: "Extract the ZIP and upload matches.json. It processes instantly, entirely in your browser.",
  },
  {
    num: "03",
    title: "Understand your patterns",
    desc: "Explore your stats, read conversation breakdowns, and chat with your AI Dating Coach.",
  },
];

export default function Landing() {
  const [email, setEmail] = useState("");
  const [submitState, setSubmitState] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [submitMessage, setSubmitMessage] = useState("");

  const handleWaitlistSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setSubmitState("loading");

    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setSubmitState("success");
        setSubmitMessage(data.message);
        setEmail("");
      } else {
        setSubmitState("error");
        setSubmitMessage(data.message || "Something went wrong.");
      }
    } catch {
      setSubmitState("error");
      setSubmitMessage("Something went wrong. Please try again.");
    }
  };

  return (
    <div
      style={{
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
        background: "hsl(225, 15%, 8%)",
        color: "hsl(220, 15%, 93%)",
        minHeight: "100vh",
      }}
    >
      {/* ─── NAV ─────────────────────────────────────────────── */}
      <nav
        className="sticky top-0 z-50"
        style={{
          background: "hsla(225, 15%, 8%, 0.9)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
          borderBottom: "1px solid hsl(225, 10%, 14%)",
        }}
      >
        <div className="max-w-5xl mx-auto px-5 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: "hsl(12, 52%, 62%)" }}
            >
              <svg width="16" height="16" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M2 14C6 7 22 7 26 14C22 21 6 21 2 14Z" stroke="white" strokeWidth="1.8" fill="none" strokeLinejoin="round"/>
                <circle cx="14" cy="14" r="4" fill="white"/>
                <circle cx="14" cy="14" r="1.8" fill="hsl(12, 52%, 62%)"/>
                <path d="M21.5 7 L22 5.5 L22.5 7 L24 7.5 L22.5 8 L22 9.5 L21.5 8 L20 7.5Z" fill="white" opacity="0.85"/>
              </svg>
            </div>
            <span className="text-base font-semibold" style={{ color: "hsl(220, 15%, 93%)" }}>
              HingeSight
            </span>
          </div>
          <button
            onClick={() => (window.location.href = "/auth")}
            className="text-sm font-medium px-4 py-2 rounded-xl transition-colors duration-150"
            style={{
              background: "hsl(12, 50%, 60%)",
              color: "white",
            }}
          >
            Sign in
          </button>
        </div>
      </nav>

      {/* ─── HERO ────────────────────────────────────────────── */}
      <section className="max-w-5xl mx-auto px-5 pt-20 pb-24">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div
            className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-full mb-6"
            style={{
              background: "hsla(12, 50%, 60%, 0.15)",
              color: "hsl(12, 50%, 70%)",
              border: "1px solid hsla(12, 50%, 60%, 0.3)",
            }}
          >
            <Sparkles className="w-3 h-3" />
            AI-powered dating analytics
          </div>

          <h1
            className="text-5xl md:text-6xl font-bold tracking-tight mb-6 leading-[1.05]"
            style={{ color: "hsl(36, 15%, 97%)" }}
          >
            Finally understand
            <br />
            your{" "}
            <span style={{ color: "hsl(12, 50%, 60%)" }}>dating patterns.</span>
          </h1>

          <p
            className="text-lg leading-relaxed mb-10"
            style={{ color: "hsl(30, 8%, 58%)" }}
          >
            Upload your Hinge data and get beautiful analytics on your matches,
            conversations, and habits. Processed privately, in your browser.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
            <button
              onClick={() => (window.location.href = "/auth")}
              className="flex items-center gap-2 px-6 py-3.5 rounded-xl text-base font-semibold transition-all duration-150 w-full sm:w-auto justify-center"
              style={{
                background: "hsl(12, 50%, 60%)",
                color: "white",
                boxShadow: "0 4px 20px hsla(12, 50%, 60%, 0.4)",
              }}
            >
              Get started free
              <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href="#waitlist"
              className="flex items-center gap-2 px-6 py-3.5 rounded-xl text-base font-medium transition-all duration-150 w-full sm:w-auto justify-center"
              style={{
                background: "hsl(20, 7%, 13%)",
                color: "hsl(36, 15%, 80%)",
                border: "1px solid hsl(20, 7%, 18%)",
              }}
            >
              Join the waitlist
            </a>
          </div>

          <p className="text-xs mt-4" style={{ color: "hsl(30, 5%, 40%)" }}>
            Free to start · No credit card required · Your data stays on your device
          </p>
        </div>

        {/* Phone mockup */}
        <div className="flex justify-center">
          <PhoneMockup />
        </div>
      </section>

      {/* ─── TRUST BAR ────────────────────────────────────────── */}
      <section
        style={{ background: "hsl(20, 8%, 11%)", borderTop: "1px solid hsl(20, 7%, 15%)", borderBottom: "1px solid hsl(20, 7%, 15%)" }}
        className="py-8"
      >
        <div className="max-w-5xl mx-auto px-5">
          <div className="flex flex-wrap justify-center gap-8 md:gap-12">
            {[
              { stat: "100%", label: "Private processing" },
              { stat: "0 bytes", label: "Data sent to servers" },
              { stat: "Free", label: "To get started" },
              { stat: "AI Coach", label: "Personalized to you" },
            ].map(({ stat, label }) => (
              <div key={label} className="text-center">
                <p
                  className="text-2xl font-bold mb-0.5"
                  style={{ color: "hsl(12, 50%, 60%)", fontVariantNumeric: "tabular-nums" }}
                >
                  {stat}
                </p>
                <p className="text-xs" style={{ color: "hsl(30, 5%, 45%)" }}>
                  {label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FEATURES ─────────────────────────────────────────── */}
      <section className="max-w-5xl mx-auto px-5 py-24">
        <div className="text-center mb-14">
          <p
            className="text-xs font-semibold tracking-widest uppercase mb-3"
            style={{ color: "hsl(12, 50%, 60%)" }}
          >
            Features
          </p>
          <h2
            className="text-3xl md:text-4xl font-bold tracking-tight"
            style={{ color: "hsl(36, 15%, 97%)" }}
          >
            Everything you need to
            <br />
            date smarter.
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          {FEATURES.map(({ icon: Icon, title, desc, color, bg }) => (
            <div
              key={title}
              className="rounded-2xl p-6"
              style={{ background: "hsl(20, 8%, 11%)", border: "1px solid hsl(20, 7%, 15%)" }}
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                style={{ background: bg }}
              >
                <Icon className="w-5 h-5" style={{ color }} />
              </div>
              <h3
                className="text-base font-semibold mb-2"
                style={{ color: "hsl(36, 15%, 93%)" }}
              >
                {title}
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: "hsl(30, 8%, 52%)" }}>
                {desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ─── HOW IT WORKS ─────────────────────────────────────── */}
      <section
        style={{ background: "hsl(20, 8%, 10%)", borderTop: "1px solid hsl(20, 7%, 15%)", borderBottom: "1px solid hsl(20, 7%, 15%)" }}
        className="py-24"
      >
        <div className="max-w-5xl mx-auto px-5">
          <div className="text-center mb-14">
            <p
              className="text-xs font-semibold tracking-widest uppercase mb-3"
              style={{ color: "hsl(12, 50%, 60%)" }}
            >
              How it works
            </p>
            <h2
              className="text-3xl md:text-4xl font-bold tracking-tight"
              style={{ color: "hsl(36, 15%, 97%)" }}
            >
              Up and running in minutes.
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {STEPS.map(({ num, title, desc }) => (
              <div key={num} className="relative">
                <p
                  className="text-5xl font-bold mb-4 leading-none"
                  style={{ color: "hsl(20, 7%, 18%)", fontVariantNumeric: "tabular-nums" }}
                >
                  {num}
                </p>
                <h3
                  className="text-base font-semibold mb-2"
                  style={{ color: "hsl(36, 15%, 93%)" }}
                >
                  {title}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: "hsl(30, 8%, 52%)" }}>
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── PRICING ─────────────────────────────────────────── */}
      <section className="max-w-5xl mx-auto px-5 py-24">
        <div className="text-center mb-14">
          <p
            className="text-xs font-semibold tracking-widest uppercase mb-3"
            style={{ color: "hsl(12, 50%, 60%)" }}
          >
            Pricing
          </p>
          <h2
            className="text-3xl md:text-4xl font-bold tracking-tight"
            style={{ color: "hsl(36, 15%, 97%)" }}
          >
            Start free. Go deeper when ready.
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-4 max-w-2xl mx-auto">
          {/* Free tier */}
          <div
            className="rounded-2xl p-6"
            style={{ background: "hsl(20, 8%, 11%)", border: "1px solid hsl(20, 7%, 15%)" }}
          >
            <p className="text-sm font-semibold mb-1" style={{ color: "hsl(30, 8%, 52%)" }}>
              Free
            </p>
            <p
              className="text-3xl font-bold mb-1"
              style={{ color: "hsl(36, 15%, 97%)", fontVariantNumeric: "tabular-nums" }}
            >
              $0
            </p>
            <p className="text-sm mb-6" style={{ color: "hsl(30, 8%, 52%)" }}>
              Forever
            </p>
            <ul className="space-y-3 mb-6">
              {[
                "Match & conversation overview",
                "Who liked first analysis",
                "3 conversation previews",
                "Privacy-first local processing",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm" style={{ color: "hsl(36, 15%, 80%)" }}>
                  <Check className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: "hsl(140, 22%, 52%)" }} />
                  {item}
                </li>
              ))}
            </ul>
            <button
              onClick={() => (window.location.href = "/auth")}
              className="w-full py-3 rounded-xl text-sm font-semibold transition-all duration-150"
              style={{
                background: "hsl(20, 7%, 17%)",
                color: "hsl(36, 15%, 80%)",
                border: "1px solid hsl(20, 7%, 22%)",
              }}
            >
              Get started
            </button>
          </div>

          {/* Premium tier */}
          <div
            className="rounded-2xl p-6 relative overflow-hidden"
            style={{ background: "hsl(20, 8%, 11%)", border: "1px solid hsl(12, 50%, 40%)" }}
          >
            <div
              className="absolute top-4 right-4 text-[10px] font-bold px-2 py-1 rounded-full"
              style={{ background: "hsla(12, 50%, 60%, 0.2)", color: "hsl(12, 50%, 70%)" }}
            >
              POPULAR
            </div>
            <p className="text-sm font-semibold mb-1" style={{ color: "hsl(12, 50%, 60%)" }}>
              Premium
            </p>
            <div className="flex items-baseline gap-1 mb-1">
              <p
                className="text-3xl font-bold"
                style={{ color: "hsl(36, 15%, 97%)", fontVariantNumeric: "tabular-nums" }}
              >
                $9.99
              </p>
              <p className="text-sm" style={{ color: "hsl(30, 8%, 52%)" }}>
                /month
              </p>
            </div>
            <p className="text-sm mb-6" style={{ color: "hsl(30, 8%, 52%)" }}>
              7-day free trial · Cancel anytime
            </p>
            <ul className="space-y-3 mb-6">
              {[
                "Everything in Free",
                "All conversation history",
                "AI Dating Coach (unlimited)",
                "Advanced pattern analysis",
                "Profile optimization tips",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm" style={{ color: "hsl(36, 15%, 80%)" }}>
                  <Check className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: "hsl(12, 50%, 60%)" }} />
                  {item}
                </li>
              ))}
            </ul>
            <button
              onClick={() => (window.location.href = "/auth")}
              className="w-full py-3 rounded-xl text-sm font-semibold transition-all duration-150"
              style={{
                background: "hsl(12, 50%, 60%)",
                color: "white",
                boxShadow: "0 4px 16px hsla(12, 50%, 60%, 0.35)",
              }}
            >
              Start free trial
            </button>
          </div>
        </div>
      </section>

      {/* ─── WAITLIST + QR ───────────────────────────────────── */}
      <section
        id="waitlist"
        style={{ background: "hsl(20, 8%, 10%)", borderTop: "1px solid hsl(20, 7%, 15%)" }}
        className="py-24"
      >
        <div className="max-w-5xl mx-auto px-5">
          <div className="grid md:grid-cols-2 gap-12 items-center max-w-3xl mx-auto">
            {/* Email form */}
            <div>
              <p
                className="text-xs font-semibold tracking-widest uppercase mb-3"
                style={{ color: "hsl(12, 50%, 60%)" }}
              >
                Coming to mobile
              </p>
              <h2
                className="text-3xl font-bold tracking-tight mb-4"
                style={{ color: "hsl(36, 15%, 97%)" }}
              >
                Get early access
                <br />
                to the app.
              </h2>
              <p
                className="text-sm leading-relaxed mb-8"
                style={{ color: "hsl(30, 8%, 52%)" }}
              >
                The native iOS and Android app is coming. Join the waitlist and be
                first to know when it drops.
              </p>

              {submitState === "success" ? (
                <div
                  className="flex items-center gap-3 p-4 rounded-xl"
                  style={{
                    background: "hsla(140, 22%, 52%, 0.1)",
                    border: "1px solid hsla(140, 22%, 52%, 0.3)",
                  }}
                >
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ background: "hsla(140, 22%, 52%, 0.2)" }}
                  >
                    <Check className="w-4 h-4" style={{ color: "hsl(140, 22%, 52%)" }} />
                  </div>
                  <div>
                    <p className="text-sm font-medium" style={{ color: "hsl(36, 15%, 93%)" }}>
                      You're on the list!
                    </p>
                    <p className="text-xs" style={{ color: "hsl(30, 8%, 52%)" }}>
                      {submitMessage}
                    </p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleWaitlistSubmit} className="space-y-3">
                  <div
                    className="flex items-center gap-2 px-4 py-1 rounded-xl"
                    style={{
                      background: "hsl(20, 7%, 13%)",
                      border: "1px solid hsl(20, 7%, 20%)",
                    }}
                  >
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="your@email.com"
                      required
                      className="flex-1 bg-transparent py-3 text-sm outline-none placeholder:text-sm"
                      style={{ color: "hsl(36, 15%, 93%)" }}
                    />
                    <button
                      type="submit"
                      disabled={submitState === "loading" || !email.trim()}
                      className="flex-shrink-0 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-150 disabled:opacity-50"
                      style={{
                        background: "hsl(12, 50%, 60%)",
                        color: "white",
                      }}
                    >
                      {submitState === "loading" ? (
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        "Notify me"
                      )}
                    </button>
                  </div>
                  {submitState === "error" && (
                    <p className="text-xs" style={{ color: "hsl(0, 70%, 60%)" }}>
                      {submitMessage}
                    </p>
                  )}
                  <p className="text-xs" style={{ color: "hsl(30, 5%, 38%)" }}>
                    No spam. Unsubscribe anytime.
                  </p>
                </form>
              )}
            </div>

            {/* QR code */}
            <div className="flex flex-col items-center gap-4">
              <div
                className="w-48 h-48 rounded-2xl flex flex-col items-center justify-center"
                style={{
                  background: "hsl(20, 7%, 13%)",
                  border: "1px solid hsl(20, 7%, 20%)",
                }}
              >
                <QRPlaceholder />
              </div>
              <div className="text-center">
                <div className="flex items-center gap-2 justify-center mb-1">
                  <Smartphone className="w-4 h-4" style={{ color: "hsl(30, 8%, 52%)" }} />
                  <p className="text-sm font-medium" style={{ color: "hsl(36, 15%, 80%)" }}>
                    iOS & Android
                  </p>
                </div>
                <p className="text-xs" style={{ color: "hsl(30, 5%, 40%)" }}>
                  QR code active at launch
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── FOOTER ──────────────────────────────────────────── */}
      <footer
        style={{ borderTop: "1px solid hsl(225, 10%, 14%)" }}
        className="py-10"
      >
        <div className="max-w-5xl mx-auto px-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ background: "hsl(12, 52%, 62%)" }}
            >
              <svg width="13" height="13" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M2 14C6 7 22 7 26 14C22 21 6 21 2 14Z" stroke="white" strokeWidth="2" fill="none" strokeLinejoin="round"/>
                <circle cx="14" cy="14" r="4" fill="white"/>
                <circle cx="14" cy="14" r="1.8" fill="hsl(12, 52%, 62%)"/>
              </svg>
            </div>
            <span className="text-sm font-semibold" style={{ color: "hsl(220, 15%, 70%)" }}>
              HingeSight
            </span>
          </div>
          <p className="text-xs" style={{ color: "hsl(30, 5%, 38%)" }}>
            Not affiliated with Hinge Inc. Your data stays on your device.
          </p>
          <button
            onClick={() => (window.location.href = "/auth")}
            className="text-xs font-medium px-4 py-2 rounded-lg transition-colors duration-150"
            style={{
              background: "hsl(20, 7%, 13%)",
              color: "hsl(36, 15%, 70%)",
              border: "1px solid hsl(20, 7%, 18%)",
            }}
          >
            Sign in →
          </button>
        </div>
      </footer>
    </div>
  );
}

function PhoneMockup() {
  return (
    <div
      className="relative mx-auto"
      style={{ width: "240px", height: "480px" }}
    >
      {/* Phone frame */}
      <div
        className="absolute inset-0 rounded-[36px] overflow-hidden"
        style={{
          background: "hsl(20, 8%, 9%)",
          border: "2px solid hsl(20, 7%, 20%)",
          boxShadow: "0 40px 80px rgba(0,0,0,0.6), 0 0 0 1px hsl(20, 7%, 14%) inset",
        }}
      >
        {/* Notch */}
        <div
          className="absolute top-3 left-1/2 -translate-x-1/2 z-10 rounded-full"
          style={{
            width: "80px",
            height: "20px",
            background: "hsl(20, 10%, 7%)",
          }}
        />

        {/* Screen content */}
        <div className="pt-10 px-4 pb-4 h-full overflow-hidden">
          {/* App header */}
          <div className="flex items-center justify-between mb-5">
            <div>
              <p
                className="text-[8px] font-bold tracking-widest uppercase"
                style={{ color: "hsl(12, 52%, 62%)" }}
              >
                HingeSight
              </p>
              <p className="text-xs font-bold" style={{ color: "hsl(36, 15%, 93%)" }}>
                Your overview
              </p>
            </div>
            <div
              className="w-6 h-6 rounded-lg flex items-center justify-center"
              style={{ background: "hsl(12, 50%, 60%)" }}
            >
              <Heart className="w-3 h-3 text-white" />
            </div>
          </div>

          {/* Mini stat cards */}
          <div className="grid grid-cols-2 gap-2 mb-3">
            {[
              { label: "Matches", val: "284", color: "hsl(12, 50%, 60%)" },
              { label: "Convos", val: "91", color: "hsl(140, 22%, 52%)" },
              { label: "Success", val: "32%", color: "hsl(38, 78%, 56%)" },
              { label: "Avg msgs", val: "8.4", color: "hsl(200, 45%, 55%)" },
            ].map(({ label, val, color }) => (
              <div
                key={label}
                className="rounded-xl p-2.5"
                style={{ background: "hsl(225, 12%, 14%)", border: "1px solid hsl(225, 10%, 19%)" }}
              >
                <p
                  className="text-sm font-bold"
                  style={{ color: "hsl(220, 15%, 93%)", fontVariantNumeric: "tabular-nums" }}
                >
                  {val}
                </p>
                <p className="text-[9px]" style={{ color: "hsl(225, 8%, 45%)" }}>
                  {label}
                </p>
              </div>
            ))}
          </div>

          {/* Mini bar */}
          <div
            className="rounded-xl p-3 mb-3"
            style={{ background: "hsl(225, 12%, 14%)", border: "1px solid hsl(225, 10%, 19%)" }}
          >
            <p className="text-[9px] font-semibold mb-2" style={{ color: "hsl(220, 15%, 93%)" }}>
              Who liked first
            </p>
            <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "hsl(225, 10%, 20%)" }}>
              <div className="h-full rounded-full w-[62%]" style={{ background: "hsl(12, 52%, 62%)" }} />
            </div>
            <div className="flex justify-between mt-1.5">
              <span className="text-[8px]" style={{ color: "hsl(12, 52%, 62%)" }}>You 62%</span>
              <span className="text-[8px]" style={{ color: "hsl(225, 8%, 45%)" }}>Them 38%</span>
            </div>
          </div>

          {/* Mini AI CTA */}
          <div
            className="rounded-xl p-2.5 flex items-center gap-2"
            style={{
              background: "hsla(12, 50%, 60%, 0.1)",
              border: "1px solid hsla(12, 50%, 60%, 0.2)",
            }}
          >
            <div
              className="w-5 h-5 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ background: "hsl(12, 50%, 60%)" }}
            >
              <Sparkles className="w-2.5 h-2.5 text-white" />
            </div>
            <p className="text-[9px] font-medium" style={{ color: "hsl(36, 15%, 80%)" }}>
              Ask your AI Coach →
            </p>
          </div>
        </div>

        {/* Bottom nav mini */}
        <div
          className="absolute bottom-0 left-0 right-0 h-12 flex items-center justify-around px-4"
          style={{ background: "hsl(225, 14%, 10%)", borderTop: "1px solid hsl(225, 10%, 16%)" }}
        >
          {[BarChart2, MessageCircle, Sparkles].map((Icon, i) => (
            <Icon
              key={i}
              className="w-4 h-4"
              style={{ color: i === 0 ? "hsl(12, 50%, 60%)" : "hsl(30, 5%, 38%)" }}
            />
          ))}
        </div>
      </div>

      {/* Glow */}
      <div
        className="absolute -inset-4 -z-10 rounded-[50px] opacity-20 blur-2xl"
        style={{ background: "hsl(12, 50%, 60%)" }}
      />
    </div>
  );
}

function QRPlaceholder() {
  const cells = Array.from({ length: 121 }, (_, i) => {
    const row = Math.floor(i / 11);
    const col = i % 11;
    const inCorner =
      (row < 3 && col < 3) ||
      (row < 3 && col > 7) ||
      (row > 7 && col < 3);
    const onBorder =
      (row === 0 && col <= 3) || (row === 2 && col <= 3) ||
      (col === 0 && row <= 3) || (col === 2 && row <= 3) ||
      (row === 0 && col >= 7) || (row === 2 && col >= 7) ||
      (col === 10 && row <= 3) || (col === 8 && row <= 3) ||
      (row === 8 && col <= 3) || (row === 10 && col <= 3) ||
      (col === 0 && row >= 7) || (col === 2 && row >= 7);
    const filled = inCorner || onBorder || (Math.random() > 0.55 && !inCorner);
    return filled;
  });

  return (
    <div className="flex flex-col items-center gap-3 p-4">
      <div className="grid gap-[2px]" style={{ gridTemplateColumns: "repeat(11, 1fr)", width: "110px" }}>
        {cells.map((filled, i) => (
          <div
            key={i}
            className="w-[8px] h-[8px] rounded-[1px]"
            style={{
              background: filled ? "hsl(36, 15%, 75%)" : "transparent",
            }}
          />
        ))}
      </div>
      <p className="text-[10px] font-medium text-center" style={{ color: "hsl(30, 5%, 40%)" }}>
        App coming soon
      </p>
    </div>
  );
}
