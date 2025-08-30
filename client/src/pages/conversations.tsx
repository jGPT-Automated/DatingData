import { useState, useEffect } from "react";
import { LocalDataStorage } from "@/lib/localDataStorage";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { MessageCircle, Clock, User, X, Lock } from "lucide-react";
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

  const isPremium = false; // Remove premium requirement for local-only version
  const freeConversations = conversations.slice(0, 3);
  const premiumConversations = conversations.slice(3);

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-indigo-50 dark:from-gray-900 dark:via-purple-900 dark:to-indigo-900 pb-20">
      <div className="max-w-sm mx-auto px-4 py-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Conversation Deep Dive
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Detailed analysis of your {conversations.length} conversations with enhanced message visualization
          </p>
        </div>

        <div className="space-y-4">
          {/* Free Conversations */}
          {freeConversations.map((conv, index) => (
            <Card 
              key={index} 
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => {
                setSelectedConversation(conv);
                setShowConversationModal(true);
              }}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <User className="w-4 h-4 text-gray-500" />
                    <h3 className="font-medium text-gray-900 dark:text-white">
                      {conv.matchName || `Match ${index + 1}`}
                    </h3>
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    {conv.messageCount} messages
                  </Badge>
                </div>
                
                <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-3">
                  {conv.lastMessage || "No messages yet"}
                </p>
                
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <div className="flex items-center space-x-1">
                    <Clock className="w-3 h-3" />
                    <span>{conv.duration || "0.0h"} duration</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <MessageCircle className="w-3 h-3" />
                    <span>You: {conv.lastMessageDate || "No date"}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {/* Premium Conversations */}
          {premiumConversations.length > 0 && (
            <>
              <div className="text-center py-4">
                <div className="flex items-center">
                  <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700"></div>
                  <div className="px-4">
                    <Lock className="w-4 h-4 text-gray-400 mx-auto" />
                  </div>
                  <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700"></div>
                </div>
              </div>

              {premiumConversations.slice(0, 3).map((conv, index) => (
                <Card key={`premium-${index}`} className="relative opacity-50">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        <User className="w-4 h-4 text-gray-500" />
                        <h3 className="font-medium text-gray-900 dark:text-white">
                          {conv.matchName || `Match ${index + 4}`}
                        </h3>
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {conv.messageCount} messages
                      </Badge>
                    </div>
                    
                    <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-3">
                      {conv.lastMessage || "No messages yet"}
                    </p>
                    
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <div className="flex items-center space-x-1">
                        <Clock className="w-3 h-3" />
                        <span>{conv.duration || "0.0h"} duration</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <MessageCircle className="w-3 h-3" />
                        <span>Them: {conv.lastMessageDate || "No date"}</span>
                      </div>
                    </div>
                  </CardContent>
                  
                  <div className="absolute inset-0 bg-gradient-to-r from-pink-500/10 to-purple-500/10 backdrop-blur-[1px] rounded-lg flex items-center justify-center">
                    <Lock className="w-6 h-6 text-gray-500" />
                  </div>
                </Card>
              ))}

              {premiumConversations.length > 3 && (
                <Card className="bg-gradient-to-r from-pink-50 to-purple-50 dark:from-pink-900/20 dark:to-purple-900/20 border-pink-200 dark:border-pink-800">
                  <CardContent className="p-4 text-center">
                    <Lock className="w-8 h-8 text-pink-500 mx-auto mb-3" />
                    <h3 className="font-medium text-gray-900 dark:text-white mb-2">
                      {premiumConversations.length - 3} More Conversations
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                      Unlock detailed conversation analysis and view all your matches with enhanced message visualization
                    </p>
                    <Link href="/subscribe">
                      <Button className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700">
                        <Lock className="w-4 h-4 mr-2" />
                        Upgrade to Premium
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </div>
      </div>

      {/* Conversation Detail Modal */}
      <Dialog open={showConversationModal} onOpenChange={setShowConversationModal}>
        <DialogContent className="max-w-sm mx-auto max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <MessageCircle className="w-5 h-5 text-blue-500" />
                <DialogTitle>{selectedConversation?.matchName || 'Conversation'}</DialogTitle>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowConversationModal(false)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
              <span>{selectedConversation?.messageCount || 0} messages</span>
              <span>{selectedConversation?.duration || '0.0h'} duration</span>
            </div>
          </DialogHeader>
          
          {selectedConversation && (
            <div className="space-y-3">
              {selectedConversation.messages?.slice(0, isPremium ? undefined : 5).map((message: any, index: number) => (
                <div key={index} className={`p-3 rounded-lg max-w-[85%] ${
                  message.sender === 'You' 
                    ? 'bg-blue-500 text-white ml-auto' 
                    : 'bg-gray-200 dark:bg-gray-700 mr-auto'
                }`}>
                  <div className="text-xs opacity-75 mb-1">
                    {message.sender} • {message.timestamp ? new Date(message.timestamp).toLocaleDateString() : 'No date'}
                  </div>
                  <div className="text-sm">
                    {message.body || message.text || 'No message content'}
                  </div>
                </div>
              ))}
              
              {!isPremium && selectedConversation.messages?.length > 5 && (
                <div className="text-center p-4 bg-gradient-to-r from-pink-50 to-purple-50 dark:from-pink-900/20 dark:to-purple-900/20 rounded-lg">
                  <Lock className="w-6 h-6 mx-auto mb-2 text-gray-500" />
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                    {selectedConversation.messages.length - 5} more messages available with Premium
                  </p>
                  <Link href="/subscribe">
                    <Button size="sm" className="bg-gradient-to-r from-pink-500 to-purple-600">
                      Upgrade to Premium
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}