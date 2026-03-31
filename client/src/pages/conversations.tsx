import { useState, useEffect } from "react";
import { LocalDataStorage } from "@/lib/localDataStorage";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { MessageCircle, Clock, User, Lock, ChevronRight, X } from "lucide-react";
import { HingeDataProcessor } from "@/lib/hingeDataProcessor";
import { Link } from "wouter";

export default function Conversations() {
  const [selectedConversation, setSelectedConversation] = useState<any>(null);
  const [showConversationModal, setShowConversationModal] = useState(false);
  const [localHingeData, setLocalHingeData] = useState<any>(null);

  useEffect(() => {
    const storedData = LocalDataStorage.getHingeData();
    setLocalHingeData(storedData);
  }, []);

  let conversations: any[] = [];

  if (localHingeData?.rawData) {
    const processor = new HingeDataProcessor();
    processor.loadJsonData(localHingeData.rawData);
    const processed = processor.processAllData();
    conversations = processed.conversations || [];
  }

  const freeConversations = conversations.slice(0, 3);
  const premiumConversations = conversations.slice(3);

  if (!localHingeData) {
    return (
      <div className="px-5 py-8 animate-fade-in">
        <div className="mb-8">
          <p className="text-xs font-semibold tracking-widest uppercase mb-2" style={{ color: 'var(--primary)' }}>
            Conversations
          </p>
          <h1 className="text-3xl font-bold tracking-tight" style={{ color: 'var(--foreground)' }}>
            Deep dive
          </h1>
        </div>
        <div
          className="rounded-2xl p-8 text-center"
          style={{ background: 'var(--card)', border: '1px solid var(--border)' }}
        >
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
            style={{ background: 'var(--muted)' }}
          >
            <MessageCircle className="w-7 h-7" style={{ color: 'var(--muted-foreground)' }} />
          </div>
          <p className="text-sm font-medium mb-1" style={{ color: 'var(--foreground)' }}>No data yet</p>
          <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>
            Upload your Hinge data on the Overview tab to see your conversations.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-5 py-8 animate-fade-in">
      {/* Header */}
      <div className="mb-6">
        <p className="text-xs font-semibold tracking-widest uppercase mb-2" style={{ color: 'var(--primary)' }}>
          Conversations
        </p>
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--foreground)' }}>
          Deep dive
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--muted-foreground)' }}>
          {conversations.length} conversations found
        </p>
      </div>

      <div className="space-y-3">
        {freeConversations.map((conv, index) => (
          <ConvoCard
            key={index}
            conv={conv}
            index={index}
            locked={false}
            onClick={() => {
              setSelectedConversation(conv);
              setShowConversationModal(true);
            }}
          />
        ))}

        {premiumConversations.length > 0 && (
          <>
            {/* Divider */}
            <div className="flex items-center gap-3 py-1">
              <div className="flex-1 h-px" style={{ background: 'var(--border)' }} />
              <div
                className="flex items-center gap-1.5 text-xs px-3 py-1 rounded-full"
                style={{ background: 'var(--muted)', color: 'var(--muted-foreground)' }}
              >
                <Lock className="w-3 h-3" />
                Premium
              </div>
              <div className="flex-1 h-px" style={{ background: 'var(--border)' }} />
            </div>

            {premiumConversations.slice(0, 3).map((conv, index) => (
              <ConvoCard
                key={`premium-${index}`}
                conv={conv}
                index={index + 3}
                locked={true}
                onClick={() => {}}
              />
            ))}

            {premiumConversations.length > 0 && (
              <Link href="/subscribe">
                <button
                  className="w-full flex items-center justify-between p-4 rounded-2xl transition-all duration-150 active:scale-[0.98]"
                  style={{ background: 'hsla(12, 50%, 60%, 0.1)', border: '1px solid hsla(12, 50%, 60%, 0.2)' }}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center"
                      style={{ background: 'var(--primary)' }}
                    >
                      <Lock className="w-4 h-4 text-white" />
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-semibold" style={{ color: 'var(--foreground)' }}>
                        Unlock all {premiumConversations.length} conversations
                      </p>
                      <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
                        Full analysis with Premium
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4" style={{ color: 'var(--muted-foreground)' }} />
                </button>
              </Link>
            )}
          </>
        )}
      </div>

      {/* Conversation Modal */}
      <Dialog open={showConversationModal} onOpenChange={setShowConversationModal}>
        <DialogContent
          className="max-w-sm mx-auto max-h-[85vh] overflow-hidden flex flex-col rounded-2xl p-0"
          style={{ background: 'var(--card)', border: '1px solid var(--border)' }}
        >
          <DialogHeader className="px-5 pt-5 pb-4" style={{ borderBottom: '1px solid var(--border)' }}>
            <div className="flex items-center justify-between">
              <div>
                <DialogTitle className="text-base font-semibold" style={{ color: 'var(--foreground)' }}>
                  {selectedConversation?.matchName || 'Conversation'}
                </DialogTitle>
                <p className="text-xs mt-0.5" style={{ color: 'var(--muted-foreground)' }}>
                  {selectedConversation?.messages?.length || 0} messages
                </p>
              </div>
              <button
                onClick={() => setShowConversationModal(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center"
                style={{ background: 'var(--muted)', color: 'var(--muted-foreground)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
            {selectedConversation?.messages?.map((msg: any, idx: number) => (
              <div
                key={idx}
                className={`flex ${msg.sender === 'You' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className="max-w-[75%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed"
                  style={{
                    background: msg.sender === 'You' ? 'var(--primary)' : 'var(--muted)',
                    color: msg.sender === 'You' ? 'white' : 'var(--foreground)',
                  }}
                >
                  {msg.body || msg.content || msg.message}
                </div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ConvoCard({
  conv,
  index,
  locked,
  onClick,
}: {
  conv: any;
  index: number;
  locked: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={locked ? undefined : onClick}
      disabled={locked}
      className={`w-full text-left rounded-2xl p-4 transition-all duration-150 ${
        locked ? 'opacity-40' : 'active:scale-[0.98]'
      }`}
      style={{ background: 'var(--card)', border: '1px solid var(--border)' }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
            style={{ background: 'var(--muted)' }}
          >
            <User className="w-4 h-4" style={{ color: 'var(--muted-foreground)' }} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-1">
              <p className="text-sm font-semibold truncate" style={{ color: 'var(--foreground)' }}>
                {conv.matchName || `Match ${index + 1}`}
              </p>
              <Badge
                className="text-[10px] ml-2 flex-shrink-0"
                style={{
                  background: 'var(--muted)',
                  color: 'var(--muted-foreground)',
                  border: 'none',
                  fontSize: '10px',
                }}
              >
                {conv.messageCount || conv.messages?.length || 0} msgs
              </Badge>
            </div>
            <p className="text-xs truncate mb-2" style={{ color: 'var(--muted-foreground)' }}>
              {conv.lastMessage || "No messages"}
            </p>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1" style={{ color: 'var(--muted-foreground)' }}>
                <Clock className="w-3 h-3" />
                <span className="text-[10px]">{conv.duration || "—"}</span>
              </div>
              <div className="flex items-center gap-1" style={{ color: 'var(--muted-foreground)' }}>
                <MessageCircle className="w-3 h-3" />
                <span className="text-[10px]">{conv.lastMessageDate || "—"}</span>
              </div>
            </div>
          </div>
        </div>
        {!locked && (
          <ChevronRight className="w-4 h-4 flex-shrink-0 self-center" style={{ color: 'var(--muted-foreground)' }} />
        )}
        {locked && (
          <Lock className="w-4 h-4 flex-shrink-0 self-center" style={{ color: 'var(--muted-foreground)' }} />
        )}
      </div>
    </button>
  );
}
