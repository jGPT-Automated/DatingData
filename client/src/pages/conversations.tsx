import { useState, useEffect } from "react";
import { LocalDataStorage } from "@/lib/localDataStorage";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { MessageCircle, Clock, User, Lock } from "lucide-react";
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

  return (
    <div className="h-full bg-slate-950 overflow-hidden flex flex-col">
      <div className="flex-1 overflow-y-auto max-w-sm mx-auto w-full px-4 py-6">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-semibold text-white mb-2">
            Conversation Deep Dive
          </h1>
          <p className="text-sm text-slate-400">
            Detailed analysis of your {conversations.length} conversations
          </p>
        </div>

        <div className="space-y-3">
          {freeConversations.map((conv, index) => (
            <Card 
              key={index} 
              className="cursor-pointer border border-slate-800 bg-slate-900 hover:bg-slate-800 transition-colors"
              onClick={() => {
                setSelectedConversation(conv);
                setShowConversationModal(true);
              }}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <User className="w-4 h-4 text-slate-500" />
                    <h3 className="font-medium text-white">
                      {conv.matchName || `Match ${index + 1}`}
                    </h3>
                  </div>
                  <Badge variant="secondary" className="text-xs bg-slate-700 text-slate-200">
                    {conv.messageCount} messages
                  </Badge>
                </div>
                
                <p className="text-sm text-slate-400 line-clamp-2 mb-3">
                  {conv.lastMessage || "No messages yet"}
                </p>
                
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <div className="flex items-center space-x-1">
                    <Clock className="w-3 h-3" />
                    <span>{conv.duration || "0.0h"}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <MessageCircle className="w-3 h-3" />
                    <span>{conv.lastMessageDate || "—"}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {premiumConversations.length > 0 && (
            <>
              <div className="text-center py-3">
                <div className="flex items-center">
                  <div className="flex-1 h-px bg-slate-800"></div>
                  <div className="px-3">
                    <Lock className="w-4 h-4 text-slate-600" />
                  </div>
                  <div className="flex-1 h-px bg-slate-800"></div>
                </div>
              </div>

              {premiumConversations.slice(0, 3).map((conv, index) => (
                <Card key={`premium-${index}`} className="relative opacity-50 border border-slate-800 bg-slate-900">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <User className="w-4 h-4 text-slate-500" />
                        <h3 className="font-medium text-white">
                          {conv.matchName || `Match ${index + 4}`}
                        </h3>
                      </div>
                      <Badge variant="secondary" className="text-xs bg-slate-700 text-slate-200">
                        {conv.messageCount} messages
                      </Badge>
                    </div>
                    
                    <p className="text-sm text-slate-400 line-clamp-2 mb-3">
                      {conv.lastMessage || "No messages yet"}
                    </p>
                    
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <div className="flex items-center space-x-1">
                        <Clock className="w-3 h-3" />
                        <span>{conv.duration || "0.0h"}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <MessageCircle className="w-3 h-3" />
                        <span>{conv.lastMessageDate || "—"}</span>
                      </div>
                    </div>
                  </CardContent>
                  
                  <div className="absolute inset-0 bg-slate-950/50 rounded-lg flex items-center justify-center">
                    <Lock className="w-6 h-6 text-slate-600" />
                  </div>
                </Card>
              ))}

              {premiumConversations.length > 3 && (
                <Card className="border border-slate-700 bg-slate-900">
                  <CardContent className="p-4 text-center">
                    <Lock className="w-6 h-6 text-slate-600 mx-auto mb-2" />
                    <h3 className="font-medium text-white mb-1">
                      {premiumConversations.length - 3} More Conversations
                    </h3>
                    <p className="text-xs text-slate-400 mb-3">
                      Unlock detailed analysis with premium
                    </p>
                    <Link href="/subscribe">
                      <Button className="w-full bg-rose-400 hover:bg-rose-500 text-slate-900 font-medium text-xs h-8">
                        <Lock className="w-3 h-3 mr-1" />
                        Upgrade
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </div>
      </div>

      <Dialog open={showConversationModal} onOpenChange={setShowConversationModal}>
        <DialogContent className="border-slate-800 bg-slate-900 text-white">
          <DialogHeader>
            <DialogTitle className="text-white">{selectedConversation?.matchName || 'Conversation'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 max-h-[60vh] overflow-y-auto">
            {selectedConversation?.messages?.map((msg: any, idx: number) => (
              <div key={idx} className="text-sm text-slate-300">
                <p className="font-medium text-slate-200">{msg.sender}</p>
                <p className="text-slate-400">{msg.body}</p>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
