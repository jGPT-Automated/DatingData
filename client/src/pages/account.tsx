import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { LocalDataStorage } from "@/lib/localDataStorage";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Upload, Trash2, LogOut, RefreshCw, Shield, Crown, ChevronRight } from "lucide-react";
import { Link } from "wouter";

export default function Account() {
  const { user } = useAuth();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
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

    setIsProcessing(true);

    try {
      const text = await file.text();
      const jsonData = JSON.parse(text);
      const localData = LocalDataStorage.saveHingeData(jsonData, file.name, file.size);
      setLocalHingeData(localData);

      toast({
        title: "Data updated",
        description: "Processed locally in your browser. Your privacy is intact.",
      });

      setIsProcessing(false);
    } catch {
      toast({
        title: "Invalid file",
        description: "That doesn't look like a valid Hinge export. Please check the file.",
        variant: "destructive",
      });
      setIsProcessing(false);
    }
  };

  const handleDeleteData = () => {
    LocalDataStorage.clearHingeData();
    setLocalHingeData(null);
    toast({
      title: "Data cleared",
      description: "Your Hinge data has been permanently removed from this device.",
    });
  };

  const displayName =
    user?.firstName && user?.lastName
      ? `${user.firstName} ${user.lastName}`
      : user?.email || "You";

  return (
    <div className="px-5 py-8 animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <p className="text-xs font-semibold tracking-widest uppercase mb-2" style={{ color: "var(--primary)" }}>
          Account
        </p>
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: "var(--foreground)" }}>
          Your profile
        </h1>
      </div>

      {/* Profile card */}
      <div
        className="rounded-2xl p-5 mb-4"
        style={{ background: "var(--card)", border: "1px solid var(--border)" }}
      >
        <div className="flex items-center gap-4">
          {user?.profileImageUrl ? (
            <img
              src={user.profileImageUrl}
              alt="Profile"
              className="w-14 h-14 rounded-full object-cover"
            />
          ) : (
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center text-xl font-bold"
              style={{ background: "var(--muted)", color: "var(--muted-foreground)" }}
            >
              {displayName.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="font-semibold truncate" style={{ color: "var(--foreground)" }}>
              {displayName}
            </p>
            {user?.email && (
              <p className="text-sm truncate" style={{ color: "var(--muted-foreground)" }}>
                {user.email}
              </p>
            )}
          </div>
        </div>

        {localHingeData && (
          <div
            className="mt-4 pt-4 flex items-center gap-2"
            style={{ borderTop: "1px solid var(--border)" }}
          >
            <div
              className="w-2 h-2 rounded-full"
              style={{ background: "hsl(140, 22%, 52%)" }}
            />
            <p className="text-xs" style={{ color: "var(--muted-foreground)" }}>
              Data loaded ·{" "}
              {localHingeData.uploadedAt
                ? new Date(localHingeData.uploadedAt).toLocaleDateString()
                : "Recently"}{" "}
              · {(localHingeData.fileSize / 1024).toFixed(0)}KB
            </p>
          </div>
        )}
      </div>

      {/* Premium CTA */}
      <Link href="/subscribe">
        <button
          className="w-full flex items-center justify-between p-4 rounded-2xl mb-4 transition-all duration-150 active:scale-[0.98]"
          style={{
            background: "hsla(12, 50%, 60%, 0.08)",
            border: "1px solid hsla(12, 50%, 60%, 0.2)",
          }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: "var(--primary)" }}
            >
              <Crown className="w-4 h-4 text-white" />
            </div>
            <div className="text-left">
              <p className="text-sm font-semibold" style={{ color: "var(--foreground)" }}>
                Upgrade to Premium
              </p>
              <p className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                Unlock all conversations & AI coaching
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4" style={{ color: "var(--muted-foreground)" }} />
        </button>
      </Link>

      {/* Data management */}
      <div
        className="rounded-2xl p-5 mb-4"
        style={{ background: "var(--card)", border: "1px solid var(--border)" }}
      >
        <h3 className="text-sm font-semibold mb-4" style={{ color: "var(--foreground)" }}>
          Your data
        </h3>

        {/* Privacy note */}
        <div
          className="flex items-start gap-2.5 p-3 rounded-xl mb-4"
          style={{ background: "hsla(140, 22%, 52%, 0.1)" }}
        >
          <Shield className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: "hsl(140, 22%, 52%)" }} />
          <p className="text-xs leading-relaxed" style={{ color: "var(--foreground)" }}>
            All processing happens in your browser. Your Hinge data never leaves your device.
          </p>
        </div>

        <div className="space-y-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleFileUpload}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isProcessing}
            className="w-full flex items-center justify-center gap-2 h-11 rounded-xl text-sm font-medium transition-all duration-150 disabled:opacity-50"
            style={{ background: "var(--primary)", color: "white" }}
          >
            {isProcessing ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4" />
                {localHingeData ? "Update data" : "Upload data"}
              </>
            )}
          </button>

          {localHingeData && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <button
                  className="w-full flex items-center justify-center gap-2 h-11 rounded-xl text-sm font-medium transition-all duration-150"
                  style={{
                    background: "var(--muted)",
                    color: "var(--muted-foreground)",
                    border: "1px solid var(--border)",
                  }}
                >
                  <Trash2 className="w-4 h-4" />
                  Delete local data
                </button>
              </AlertDialogTrigger>
              <AlertDialogContent
                className="rounded-2xl mx-4"
                style={{ background: "var(--card)", border: "1px solid var(--border)" }}
              >
                <AlertDialogHeader>
                  <AlertDialogTitle style={{ color: "var(--foreground)" }}>
                    Delete your data?
                  </AlertDialogTitle>
                  <AlertDialogDescription style={{ color: "var(--muted-foreground)" }}>
                    This will permanently remove your Hinge data from this browser. You can always upload it again.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel
                    className="rounded-xl"
                    style={{
                      background: "var(--muted)",
                      color: "var(--foreground)",
                      border: "1px solid var(--border)",
                    }}
                  >
                    Cancel
                  </AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleDeleteData}
                    className="rounded-xl"
                    style={{ background: "var(--destructive)", color: "white" }}
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </div>

      {/* Sign out */}
      <button
        onClick={() => (window.location.href = "/api/logout")}
        className="w-full flex items-center justify-center gap-2 h-11 rounded-2xl text-sm font-medium transition-all duration-150"
        style={{
          background: "var(--muted)",
          color: "var(--muted-foreground)",
          border: "1px solid var(--border)",
        }}
      >
        <LogOut className="w-4 h-4" />
        Sign out
      </button>
    </div>
  );
}
