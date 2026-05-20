import { useState, useEffect, useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Sparkles, ArrowUp } from "lucide-react";
import { LocalDataStorage } from "@/lib/localDataStorage";
import { HingeDataProcessor } from "@/lib/hingeDataProcessor";

interface ChatMessage {
  id: string;
  content: string;
  role: "user" | "assistant";
  timestamp: Date;
}

const QUICK_PROMPTS = [
  "What am I doing well?",
  "Why do conversations die out?",
  "How can I improve my openers?",
  "What patterns do you see?",
];

function getUserStats() {
  const stored = LocalDataStorage.getHingeData();
  if (!stored?.rawData) return null;
  try {
    const processor = new HingeDataProcessor();
    processor.loadJsonData(stored.rawData);
    const processed = processor.processAllData();
    return {
      totalMatches: processed.totalMatches,
      totalConversations: processed.totalConversations,
      successRate: processed.successRate,
      avgMessages: processed.averageMessagesPerConversation,
      youLikedFirst: processed.youLikedFirst,
      theyLikedFirst: processed.theyLikedFirst,
    };
  } catch {
    return null;
  }
}

export default function Insights() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const userStats = getUserStats();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const welcomeText = userStats
      ? `Hey! I've looked at your data — ${userStats.totalMatches} matches, ${userStats.totalConversations} conversations, and a ${userStats.successRate?.toFixed(1)}% match rate. What do you want to dig into?`
      : "Hey! I'm your AI dating coach. Upload your Hinge data on the Overview tab and I can give you personalized insights based on your actual patterns. What would you like to explore?";

    setMessages([
      {
        id: "welcome",
        content: welcomeText,
        role: "assistant",
        timestamp: new Date(),
      },
    ]);
  }, []);

  const handleSendMessage = async (text?: string) => {
    const messageText = text || newMessage.trim();
    if (!messageText) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      content: messageText,
      role: "user",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setNewMessage("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/ai-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: messageText,
          userStats: userStats || undefined,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "AI chat failed");
      }

      const data = await response.json();
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        content: data.response,
        role: "assistant",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error: any) {
      toast({
        title: "Couldn't reach the coach",
        description: error.message || "Something went wrong. Please try again.",
        variant: "destructive",
      });
    }

    setIsLoading(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const hasOnlyWelcome = messages.length === 1;

  return (
    <div
      ref={containerRef}
      className="flex flex-col"
      style={{
        /* dvh shrinks when iOS keyboard opens — keeps input above keyboard */
        height: "calc(100dvh - 64px)",
        maxHeight: "calc(100dvh - 64px)",
        background: "var(--background)",
        overflow: "hidden",
        position: "relative",
      }}
    >
      {/* Header */}
      <div
        className="flex-shrink-0 px-5 py-4"
        style={{ borderBottom: "1px solid var(--border)" }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: "var(--primary)" }}
          >
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <h1
              className="text-base font-semibold leading-tight"
              style={{ color: "var(--foreground)" }}
            >
              Dating Coach AI
            </h1>
            <p className="text-xs" style={{ color: "var(--muted-foreground)" }}>
              Powered by Gemini
            </p>
          </div>
        </div>
      </div>

      {/* Messages — scrollable middle */}
      <div
        className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-4 space-y-4"
        style={{ WebkitOverflowScrolling: "touch" } as React.CSSProperties}
      >
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.role === "user" ? "justify-end" : "justify-start"} animate-fade-in`}
          >
            {message.role === "assistant" && (
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mr-2 mt-1"
                style={{ background: "hsla(12, 52%, 62%, 0.15)" }}
              >
                <Sparkles className="w-3.5 h-3.5" style={{ color: "var(--primary)" }} />
              </div>
            )}
            <div
              className="text-sm leading-relaxed"
              style={{
                maxWidth: "78%",
                padding: "10px 14px",
                borderRadius: "18px",
                background:
                  message.role === "user"
                    ? "var(--primary)"
                    : "var(--card)",
                color:
                  message.role === "user"
                    ? "white"
                    : "var(--foreground)",
                border:
                  message.role === "assistant"
                    ? "1px solid var(--border)"
                    : "none",
                borderBottomRightRadius: message.role === "user" ? "6px" : "18px",
                borderBottomLeftRadius: message.role === "assistant" ? "6px" : "18px",
                wordBreak: "break-word",
              }}
            >
              {message.content}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start animate-fade-in">
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mr-2 mt-1"
              style={{ background: "hsla(12, 52%, 62%, 0.15)" }}
            >
              <Sparkles className="w-3.5 h-3.5" style={{ color: "var(--primary)" }} />
            </div>
            <div
              className="px-4 py-3 rounded-2xl flex items-center gap-2"
              style={{ background: "var(--card)", border: "1px solid var(--border)" }}
            >
              <Loader2 className="w-4 h-4 animate-spin" style={{ color: "var(--muted-foreground)" }} />
              <span className="text-sm" style={{ color: "var(--muted-foreground)" }}>
                Thinking…
              </span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick prompts — show only at start */}
      {hasOnlyWelcome && !isLoading && (
        <div className="flex-shrink-0 px-4 pb-2">
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                onClick={() => handleSendMessage(prompt)}
                className="flex-shrink-0 text-xs px-3 py-2 rounded-full transition-colors duration-150 whitespace-nowrap"
                style={{
                  background: "var(--muted)",
                  color: "var(--muted-foreground)",
                  border: "1px solid var(--border)",
                }}
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input bar — sticks above keyboard because of dvh container */}
      <div
        className="flex-shrink-0 px-4 py-3"
        style={{
          borderTop: "1px solid var(--border)",
          background: "var(--card)",
          paddingBottom: "calc(12px + env(safe-area-inset-bottom, 0px))",
        }}
      >
        <div
          className="flex items-center gap-2 px-4 rounded-2xl"
          style={{
            background: "var(--muted)",
            border: "1px solid var(--border)",
            minHeight: "44px",
          }}
        >
          <input
            ref={inputRef}
            type="text"
            inputMode="text"
            placeholder="Ask about your dating patterns…"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={isLoading}
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-sm py-3"
            style={{ color: "var(--foreground)" }}
          />
          <button
            onClick={() => handleSendMessage()}
            disabled={isLoading || !newMessage.trim()}
            className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-150 disabled:opacity-40"
            style={{
              background: newMessage.trim() ? "var(--primary)" : "var(--accent)",
            }}
          >
            <ArrowUp className="w-4 h-4 text-white" />
          </button>
        </div>
      </div>
    </div>
  );
}
