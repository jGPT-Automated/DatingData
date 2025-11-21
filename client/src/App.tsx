import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { BarChart, MessageCircle, Brain, User } from "lucide-react";
import Landing from "@/pages/landing";
import Overview from "@/pages/overview";
import Conversations from "@/pages/conversations";
import Insights from "@/pages/insights";
import Account from "@/pages/account";
import Subscribe from "@/pages/subscribe";
import NotFound from "@/pages/not-found";

function AuthenticatedApp() {
  const [location, setLocation] = useLocation();

  const navItems = [
    { path: "/", label: "Overview", icon: BarChart },
    { path: "/conversations", label: "Conversations", icon: MessageCircle },
    { path: "/insights", label: "Insights", icon: Brain },
    { path: "/account", label: "Account", icon: User },
  ];

  // Check if on insights page for full-screen layout
  const isInsightsPage = location === '/insights';

  if (isInsightsPage) {
    return (
      <div className="h-screen flex flex-col">
        <Switch>
          <Route path="/insights" component={Insights} />
          <Route component={NotFound} />
        </Switch>

        {/* Bottom Navigation */}
        <div className="fixed bottom-0 left-0 right-0 bg-slate-900 border-t border-slate-800 shadow-lg">
          <div className="max-w-lg mx-auto px-6">
            <div className="flex justify-around py-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location === item.path;
                
                return (
                  <Button
                    key={item.path}
                    variant="ghost"
                    size="sm"
                    onClick={() => setLocation(item.path)}
                    className={`flex flex-col items-center gap-1 py-2 px-3 transition-all duration-200 ${
                      isActive 
                        ? 'text-blue-400' 
                        : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-xs font-medium">{item.label}</span>
                  </Button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      {/* Main Content */}
      <div className="max-w-lg mx-auto px-4 py-6 pb-24">
        <Switch>
          <Route path="/" component={Overview} />
          <Route path="/conversations" component={Conversations} />
          <Route path="/insights" component={Insights} />
          <Route path="/account" component={Account} />
          <Route path="/subscribe" component={Subscribe} />
          <Route component={NotFound} />
        </Switch>
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border-t border-slate-200 dark:border-slate-700 shadow-lg">
        <div className="max-w-lg mx-auto px-6">
          <div className="flex justify-around py-3">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location === item.path;
              
              return (
                <Button
                  key={item.path}
                  variant="ghost"
                  size="sm"
                  onClick={() => setLocation(item.path)}
                  className={`flex flex-col items-center space-y-1 py-3 px-3 rounded-xl transition-all duration-200 ${
                    isActive 
                      ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30' 
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'text-blue-600 dark:text-blue-400' : ''}`} />
                  <span className="text-xs font-medium">{item.label}</span>
                </Button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {isLoading || !isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <Route path="*" component={AuthenticatedApp} />
      )}
    </Switch>
  );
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
