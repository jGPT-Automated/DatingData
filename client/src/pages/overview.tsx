import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { HingeDataProcessor } from "@/lib/hingeDataProcessor";
import { LocalDataStorage } from "@/lib/localDataStorage";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Upload, FileText, Heart, MessageCircle, TrendingUp, BarChart2, Sparkles, ChevronRight } from "lucide-react";
import { useLocation } from "wouter";

export default function Overview() {
  const { user } = useAuth();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingFile, setUploadingFile] = useState<File | null>(null);
  const [, setLocation] = useLocation();
  const [localHingeData, setLocalHingeData] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    const storedData = LocalDataStorage.getHingeData();
    setLocalHingeData(storedData);
  }, []);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/json") {
      toast({
        title: "Invalid file type",
        description: "Please upload a JSON file from your Hinge data export.",
        variant: "destructive",
      });
      return;
    }

    setUploadingFile(file);
    setIsProcessing(true);

    try {
      const text = await file.text();
      const jsonData = JSON.parse(text);
      const localData = LocalDataStorage.saveHingeData(jsonData, file.name, file.size);
      setLocalHingeData(localData);

      toast({
        title: "Data processed",
        description: "Your Hinge data was processed in your browser. Nothing was sent to our servers.",
      });

      setUploadingFile(null);
      setIsProcessing(false);
    } catch {
      toast({
        title: "Invalid file",
        description: "That file doesn't look right. Make sure you're uploading matches.json from your Hinge export.",
        variant: "destructive",
      });
      setUploadingFile(null);
      setIsProcessing(false);
    }
  };

  let processedStats = null;

  if (localHingeData?.rawData) {
    const processor = new HingeDataProcessor();
    processor.loadJsonData(localHingeData.rawData);
    const processed = processor.processAllData();

    processedStats = {
      totalMatches: processed.totalMatches || 0,
      totalConversations: processed.totalConversations || 0,
      successRate: processed.successRate || 0,
      avgMessages: processed.averageMessagesPerConversation || 0,
      youLikedFirst: processed.youLikedFirst || 0,
      theyLikedFirst: processed.theyLikedFirst || 0,
    };
  }

  if (!localHingeData) {
    return (
      <div className="px-5 py-8 animate-fade-in">
        {/* Header */}
        <div className="mb-8">
          <p className="text-xs font-semibold tracking-widest uppercase mb-2" style={{ color: 'var(--primary)' }}>
            Hinge Insights
          </p>
          <h1 className="text-3xl font-bold tracking-tight" style={{ color: 'var(--foreground)' }}>
            Know your<br />dating patterns.
          </h1>
          <p className="text-sm mt-2" style={{ color: 'var(--muted-foreground)' }}>
            Upload your Hinge data to get started. It stays on your device.
          </p>
        </div>

        {/* Upload card */}
        <div
          className="rounded-2xl p-6 mb-6"
          style={{ background: 'var(--card)', border: '1px solid var(--border)' }}
        >
          <div className="flex flex-col items-center text-center">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
              style={{ background: 'hsla(12, 50%, 60%, 0.12)' }}
            >
              <FileText className="w-7 h-7" style={{ color: 'var(--primary)' }} />
            </div>
            <h2 className="text-lg font-semibold mb-1" style={{ color: 'var(--foreground)' }}>
              Upload matches.json
            </h2>
            <p className="text-sm mb-6 leading-relaxed" style={{ color: 'var(--muted-foreground)' }}>
              From your Hinge data export. Supports files of any size.
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleFileUpload}
              className="hidden"
            />
            <Button
              onClick={() => fileInputRef.current?.click()}
              disabled={isProcessing}
              className="w-full h-12 text-base font-semibold rounded-xl btn-primary-glow transition-all duration-200"
              style={{
                background: 'var(--primary)',
                color: 'var(--primary-foreground)',
              }}
            >
              {isProcessing ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Processing locally...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Upload className="w-4 h-4" />
                  Choose file
                </div>
              )}
            </Button>

            {uploadingFile && (
              <p className="text-xs mt-2" style={{ color: 'var(--muted-foreground)' }}>
                {uploadingFile.name}
              </p>
            )}
          </div>

          {/* Lock badge */}
          <div
            className="flex items-center gap-2 mt-5 pt-5 rounded-b-xl"
            style={{ borderTop: '1px solid var(--border)' }}
          >
            <div
              className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ background: 'hsla(140, 22%, 52%, 0.15)' }}
            >
              <span className="text-[10px]">🔒</span>
            </div>
            <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
              Processed in your browser. Never sent to our servers.
            </p>
          </div>
        </div>

        {/* How to get data */}
        <div
          className="rounded-2xl p-5"
          style={{ background: 'var(--card)', border: '1px solid var(--border)' }}
        >
          <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--foreground)' }}>
            How to get your data
          </h3>
          <ol className="space-y-2">
            {[
              "Open Hinge → Settings → Account",
              "Tap Download My Data",
              "Wait for the email (up to 48 hrs)",
              "Extract the ZIP, find matches.json",
            ].map((step, i) => (
              <li key={i} className="flex items-start gap-3">
                <span
                  className="w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5"
                  style={{ background: 'hsla(12, 50%, 60%, 0.15)', color: 'var(--primary)' }}
                >
                  {i + 1}
                </span>
                <span className="text-sm" style={{ color: 'var(--muted-foreground)' }}>{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    );
  }

  const total = processedStats!.youLikedFirst + processedStats!.theyLikedFirst;
  const youPct = total > 0 ? Math.round((processedStats!.youLikedFirst / total) * 100) : 0;
  const themPct = 100 - youPct;

  return (
    <div className="px-5 py-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-xs font-semibold tracking-widest uppercase mb-1" style={{ color: 'var(--primary)' }}>
            Hinge Insights
          </p>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--foreground)' }}>
            Your overview
          </h1>
        </div>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg transition-colors"
          style={{ color: 'var(--muted-foreground)', background: 'var(--muted)' }}
        >
          <Upload className="w-3 h-3" />
          Update
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        onChange={handleFileUpload}
        className="hidden"
      />

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <StatCard
          icon={<Heart className="w-4 h-4" />}
          label="Matches"
          value={processedStats!.totalMatches.toLocaleString()}
          accent="terracotta"
        />
        <StatCard
          icon={<MessageCircle className="w-4 h-4" />}
          label="Conversations"
          value={processedStats!.totalConversations.toLocaleString()}
          accent="sage"
        />
        <StatCard
          icon={<TrendingUp className="w-4 h-4" />}
          label="Success rate"
          value={`${processedStats!.successRate.toFixed(1)}%`}
          accent="amber"
        />
        <StatCard
          icon={<BarChart2 className="w-4 h-4" />}
          label="Avg messages"
          value={processedStats!.avgMessages.toFixed(1)}
          accent="blue"
        />
      </div>

      {/* Who liked first */}
      <div
        className="rounded-2xl p-5 mb-4"
        style={{ background: 'var(--card)', border: '1px solid var(--border)' }}
      >
        <h3 className="text-sm font-semibold mb-4" style={{ color: 'var(--foreground)' }}>
          Who liked first
        </h3>
        <div className="flex items-center gap-3 mb-4">
          <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: 'var(--muted)' }}>
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{ width: `${youPct}%`, background: 'var(--primary)' }}
            />
          </div>
        </div>
        <div className="flex justify-between">
          <div>
            <p className="text-xl font-bold stat-number" style={{ color: 'var(--primary)' }}>{youPct}%</p>
            <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>You liked first</p>
          </div>
          <div className="text-right">
            <p className="text-xl font-bold stat-number" style={{ color: 'var(--foreground)' }}>{themPct}%</p>
            <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>They liked first</p>
          </div>
        </div>
      </div>

      {/* AI coach CTA */}
      <button
        onClick={() => setLocation('/insights')}
        className="w-full flex items-center justify-between p-4 rounded-2xl transition-all duration-150 active:scale-[0.98]"
        style={{ background: 'hsla(12, 50%, 60%, 0.1)', border: '1px solid hsla(12, 50%, 60%, 0.2)' }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: 'var(--primary)' }}
          >
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div className="text-left">
            <p className="text-sm font-semibold" style={{ color: 'var(--foreground)' }}>
              Ask your AI Coach
            </p>
            <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
              Personalized advice based on your data
            </p>
          </div>
        </div>
        <ChevronRight className="w-4 h-4" style={{ color: 'var(--muted-foreground)' }} />
      </button>
    </div>
  );
}

type AccentType = "terracotta" | "sage" | "amber" | "blue";

function StatCard({
  icon,
  label,
  value,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  accent: AccentType;
}) {
  const accentMap: Record<AccentType, { bg: string; icon: string }> = {
    terracotta: { bg: "hsla(12, 50%, 60%, 0.1)", icon: "var(--primary)" },
    sage: { bg: "hsla(140, 22%, 52%, 0.1)", icon: "hsl(140, 22%, 52%)" },
    amber: { bg: "hsla(38, 78%, 56%, 0.1)", icon: "hsl(38, 78%, 56%)" },
    blue: { bg: "hsla(200, 45%, 55%, 0.1)", icon: "hsl(200, 45%, 55%)" },
  };

  const { bg, icon: iconColor } = accentMap[accent];

  return (
    <div
      className="rounded-2xl p-4"
      style={{ background: 'var(--card)', border: '1px solid var(--border)' }}
    >
      <div
        className="w-8 h-8 rounded-xl flex items-center justify-center mb-3"
        style={{ background: bg, color: iconColor }}
      >
        {icon}
      </div>
      <p className="text-2xl font-bold stat-number mb-0.5" style={{ color: 'var(--foreground)' }}>
        {value}
      </p>
      <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
        {label}
      </p>
    </div>
  );
}
