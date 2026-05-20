import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { BarChart2, MessageCircle, Sparkles, User } from "lucide-react";
import Landing from "@/pages/landing";
import Auth from "@/pages/auth";
import Overview from "@/pages/overview";
import Conversations from "@/pages/conversations";
import Insights from "@/pages/insights";
import Account from "@/pages/account";
import Subscribe from "@/pages/subscribe";
import NotFound from "@/pages/not-found";

const navItems = [
  { path: "/", label: "Overview", icon: BarChart2 },
  { path: "/conversations", label: "Convos", icon: MessageCircle },
  { path: "/insights", label: "Coach", icon: Sparkles },
  { path: "/account", label: "Account", icon: User },
];

function BottomNav() {
  const [location, setLocation] = useLocation();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50"
      style={{ background: "var(--card)", borderTop: "1px solid var(--border)" }}
    >
      <div className="max-w-lg mx-auto px-2">
        <div className="flex justify-around py-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.path;
            return (
              <button
                key={item.path}
                onClick={() => setLocation(item.path)}
                className="flex flex-col items-center gap-0.5 px-4 py-2 min-w-[56px] min-h-[44px] rounded-xl transition-colors duration-150"
                style={{ color: isActive ? "var(--primary)" : "var(--muted-foreground)" }}
              >
                <div className="relative">
                  <Icon className="w-5 h-5" strokeWidth={isActive ? 2.5 : 1.8} />
                  {isActive && (
                    <span
                      className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full"
                      style={{ background: "var(--primary)" }}
                    />
                  )}
                </div>
                <span
                  className="text-[10px] leading-tight"
                  style={{ fontWeight: isActive ? 600 : 400 }}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

function AuthenticatedApp() {
  return (
    <div
      className="min-h-screen"
      style={{ background: "var(--background)", overflowX: "hidden" }}
    >
      <div className="max-w-lg mx-auto w-full pb-20">
        <Switch>
          <Route path="/" component={Overview} />
          <Route path="/conversations" component={Conversations} />
          <Route path="/insights" component={Insights} />
          <Route path="/account" component={Account} />
          <Route path="/subscribe" component={Subscribe} />
          <Route component={NotFound} />
        </Switch>
      </div>
      <BottomNav />
    </div>
  );
}

function Router() {
  const { isAuthenticated, isLoading } = useAuth();
  const [location] = useLocation();

  if (isLoading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: "var(--background)" }}
      >
        <div
          className="w-10 h-10 rounded-2xl flex items-center justify-center"
          style={{ background: "var(--primary)" }}
        >
          <Sparkles className="w-5 h-5 text-white animate-pulse" />
        </div>
      </div>
    );
  }

  // Public routes accessible without auth
  if (location === "/landing") return <Landing />;
  if (location === "/auth") return <Auth />;

  if (!isAuthenticated) {
    // Show landing for root, auth page for everything else
    if (location === "/") return <Landing />;
    return <Auth />;
  }

  return <AuthenticatedApp />;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
