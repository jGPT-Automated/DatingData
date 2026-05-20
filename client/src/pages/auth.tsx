import { useState } from "react";
import { useLocation } from "wouter";
import { Heart, Mail, Lock, User, Eye, EyeOff, Chrome } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { GuestAuth } from "@/lib/guestAuth";
import { apiRequest, queryClient } from "@/lib/queryClient";

type Tab = "signin" | "signup";

export default function Auth() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [tab, setTab] = useState<Tab>("signin");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [form, setForm] = useState({ firstName: "", email: "", password: "" });

  function set(field: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.email || !form.password) {
      toast({ title: "Please fill in all fields", variant: "destructive" });
      return;
    }

    setIsLoading(true);
    try {
      const endpoint = tab === "signup" ? "/api/auth/register" : "/api/auth/login";
      const body: any = { email: form.email, password: form.password };
      if (tab === "signup" && form.firstName) body.firstName = form.firstName;

      await apiRequest(endpoint, { method: "POST", body: JSON.stringify(body) });
      await queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setLocation("/");
    } catch (err: any) {
      const msg = await err?.response?.json?.().catch(() => null);
      toast({
        title: tab === "signup" ? "Sign up failed" : "Sign in failed",
        description: msg?.message || "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }

  function handleGuestSignIn() {
    GuestAuth.signIn();
    window.dispatchEvent(new Event("guest-auth-change"));
    setLocation("/");
  }

  function handleReplitSignIn() {
    window.location.href = "/api/login";
  }

  function handleGoogleSignIn() {
    window.location.href = "/api/auth/google";
  }

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4 py-12"
      style={{ background: "var(--background)" }}
    >
      {/* Logo */}
      <div className="flex flex-col items-center gap-3 mb-8">
        <div
          className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg"
          style={{ background: "var(--primary)" }}
        >
          <Heart className="w-6 h-6 text-white" strokeWidth={2.5} />
        </div>
        <div className="text-center">
          <h1 className="text-xl font-bold" style={{ color: "var(--foreground)" }}>
            Hinge Insights
          </h1>
          <p className="text-sm" style={{ color: "var(--muted-foreground)" }}>
            Understand your dating patterns
          </p>
        </div>
      </div>

      {/* Card */}
      <div
        className="w-full max-w-sm rounded-3xl p-6 shadow-xl"
        style={{ background: "var(--card)", border: "1px solid var(--border)" }}
      >
        {/* Tabs */}
        <div
          className="flex rounded-xl p-1 mb-6"
          style={{ background: "var(--background)" }}
        >
          {(["signin", "signup"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className="flex-1 py-2 rounded-lg text-sm font-medium transition-all duration-150"
              style={{
                background: tab === t ? "var(--primary)" : "transparent",
                color: tab === t ? "white" : "var(--muted-foreground)",
              }}
            >
              {t === "signin" ? "Sign in" : "Create account"}
            </button>
          ))}
        </div>

        {/* Email/Password Form */}
        <form onSubmit={handleSubmit} className="space-y-4 mb-5">
          {tab === "signup" && (
            <div className="space-y-1.5">
              <Label style={{ color: "var(--muted-foreground)", fontSize: "0.8rem" }}>
                First name
              </Label>
              <div className="relative">
                <User
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
                  style={{ color: "var(--muted-foreground)" }}
                />
                <Input
                  type="text"
                  placeholder="Alex"
                  value={form.firstName}
                  onChange={set("firstName")}
                  className="pl-10"
                  style={{
                    background: "var(--background)",
                    border: "1px solid var(--border)",
                    color: "var(--foreground)",
                  }}
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <Label style={{ color: "var(--muted-foreground)", fontSize: "0.8rem" }}>
              Email
            </Label>
            <div className="relative">
              <Mail
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
                style={{ color: "var(--muted-foreground)" }}
              />
              <Input
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={set("email")}
                className="pl-10"
                style={{
                  background: "var(--background)",
                  border: "1px solid var(--border)",
                  color: "var(--foreground)",
                }}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label style={{ color: "var(--muted-foreground)", fontSize: "0.8rem" }}>
              Password
            </Label>
            <div className="relative">
              <Lock
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
                style={{ color: "var(--muted-foreground)" }}
              />
              <Input
                type={showPassword ? "text" : "password"}
                placeholder={tab === "signup" ? "Min. 8 characters" : "Your password"}
                value={form.password}
                onChange={set("password")}
                className="pl-10 pr-10"
                style={{
                  background: "var(--background)",
                  border: "1px solid var(--border)",
                  color: "var(--foreground)",
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2"
                style={{ color: "var(--muted-foreground)" }}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full h-11 font-semibold rounded-xl mt-1"
            style={{ background: "var(--primary)", color: "white" }}
          >
            {isLoading
              ? "Please wait…"
              : tab === "signin"
              ? "Sign in"
              : "Create account"}
          </Button>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-3 mb-5">
          <div className="flex-1 h-px" style={{ background: "var(--border)" }} />
          <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>
            or continue with
          </span>
          <div className="flex-1 h-px" style={{ background: "var(--border)" }} />
        </div>

        {/* Social Buttons */}
        <div className="space-y-3">
          {/* Replit */}
          <button
            onClick={handleReplitSignIn}
            className="w-full h-11 flex items-center justify-center gap-3 rounded-xl text-sm font-medium transition-all duration-150 hover:opacity-90"
            style={{
              background: "var(--background)",
              border: "1px solid var(--border)",
              color: "var(--foreground)",
            }}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M5 5h6v6H5zm8 0h6v6h-6zm-8 8h6v6H5zm8 0h6v6h-6z" />
            </svg>
            Continue with Replit
          </button>

          {/* Google */}
          <button
            onClick={handleGoogleSignIn}
            className="w-full h-11 flex items-center justify-center gap-3 rounded-xl text-sm font-medium transition-all duration-150 hover:opacity-90"
            style={{
              background: "var(--background)",
              border: "1px solid var(--border)",
              color: "var(--foreground)",
            }}
          >
            <Chrome className="w-4 h-4" />
            Continue with Google
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3 pt-1">
            <div className="flex-1 h-px" style={{ background: "var(--border)" }} />
            <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>
              just exploring?
            </span>
            <div className="flex-1 h-px" style={{ background: "var(--border)" }} />
          </div>

          {/* Guest */}
          <button
            onClick={handleGuestSignIn}
            className="w-full h-11 flex items-center justify-center gap-3 rounded-xl text-sm font-medium transition-all duration-150 hover:opacity-80"
            style={{
              border: "1px dashed var(--border)",
              color: "var(--muted-foreground)",
            }}
          >
            <Heart className="w-4 h-4" style={{ color: "var(--primary)" }} />
            Continue as Guest
            <span
              className="text-xs px-1.5 py-0.5 rounded-full"
              style={{ background: "var(--primary)", color: "white", opacity: 0.85 }}
            >
              demo data
            </span>
          </button>
        </div>
      </div>

      {/* Footer */}
      <p
        className="text-xs mt-6 text-center max-w-xs"
        style={{ color: "var(--muted-foreground)" }}
      >
        Your Hinge data never leaves your device.
        <br />
        We only store your account info.
      </p>
    </div>
  );
}
