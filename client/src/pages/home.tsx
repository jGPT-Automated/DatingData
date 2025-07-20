import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { HingeDataProcessor } from "@/lib/hingeDataProcessor";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Upload, FileText, BarChart, Heart, MessageCircle, TrendingUp, Users, LogOut, RefreshCw, X, Lock } from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingFile, setUploadingFile] = useState<File | null>(null);
  const [selectedConversation, setSelectedConversation] = useState<any>(null);
  const [showConversationModal, setShowConversationModal] = useState(false);

  // Fetch user data and hinge data
  const { data: userData } = useQuery({
    queryKey: ["/api/user"],
    retry: false,
  });

  const { data: hingeData, isLoading: hingeDataLoading } = useQuery({
    queryKey: ["/api/hinge-data"],
    retry: false,
  });

  const uploadMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/upload-hinge-data", {
        rawData: data
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Data uploaded successfully!",
        description: "Your Hinge data has been processed and analyzed.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/hinge-data"] });
      setUploadingFile(null);
    },
    onError: (error: any) => {
      toast({
        title: "Upload failed",
        description: error.message || "Failed to upload your data. Please try again.",
        variant: "destructive",
      });
      setUploadingFile(null);
    },
  });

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

    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "Large file detected",
        description: "This file is quite large. Upload may take a moment...",
      });
    }

    setUploadingFile(file);

    try {
      const text = await file.text();
      const jsonData = JSON.parse(text);
      uploadMutation.mutate(jsonData);
    } catch (error) {
      toast({
        title: "Invalid JSON file",
        description: "The file you uploaded is not valid JSON. Please check your export.",
        variant: "destructive",
      });
      setUploadingFile(null);
    }
  };

  const handleUpdateData = () => {
    fileInputRef.current?.click();
  };

  // Process the Hinge data
  let processedStats = null;
  let conversations: any[] = [];
  
  if (hingeData?.rawData) {
    const processor = new HingeDataProcessor();
    processor.loadJsonData(hingeData.rawData);
    const processed = processor.processAllData();
    
    processedStats = {
      totalMatches: processed.totalMatches || 0,
      totalConversations: processed.totalConversations || 0,
      successRate: processed.successRate || 0,
      avgMessages: processed.averageMessagesPerConversation || 0,
      youLikedFirst: processed.youLikedFirst || 0,
      theyLikedFirst: processed.theyLikedFirst || 0,
      totalInteractions: (processed.totalMatches || 0) + (processed.totalConversations || 0)
    };

    // Get conversation data with message details
    conversations = processed.conversations || [];
  }

  const isPremium = userData?.isPremium || userData?.subscription?.status === 'active';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      {/* Mobile-First Header */}
      <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border-b border-slate-200 dark:border-slate-700 sticky top-0 z-40 shadow-sm">
        <div className="max-w-lg mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                <Heart className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">InsightEdge</h1>
                {user?.email && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">{user.email}</p>
                )}
              </div>
            </div>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => window.location.href = '/api/logout'}
              className="text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-6 py-8 space-y-8">
        {!hingeData ? (
          /* Upload Section */
          <div className="space-y-6">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto shadow-lg">
                <Heart className="w-8 h-8 text-white" />
              </div>
              <div>
                <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
                  InsightEdge Analytics
                </h2>
                <p className="text-slate-600 dark:text-slate-300 text-base">
                  Upload your Hinge data to unlock insights
                </p>
              </div>
              <Badge className="text-xs bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 border border-blue-200 dark:border-blue-700">
                v3.3 • Enhanced Analytics
              </Badge>
            </div>

            <Card className="border-0 shadow-xl bg-white dark:bg-slate-800">
              <CardHeader className="text-center pb-4">
                <div className="flex items-center justify-center space-x-3 mb-4">
                  <div className="p-2 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
                    <Upload className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <CardTitle className="text-xl text-slate-900 dark:text-white">Upload Your Data</CardTitle>
                </div>
                <p className="text-slate-600 dark:text-slate-400">
                  Upload your matches.json file from your Hinge data export to analyze your dating journey
                </p>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="border-2 border-dashed border-slate-200 dark:border-slate-600 rounded-xl p-8 text-center bg-slate-50 dark:bg-slate-700/50">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                    <FileText className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2 text-slate-900 dark:text-white">Choose your matches.json file</h3>
                  <p className="text-slate-600 dark:text-slate-400 mb-6">
                    Supports large JSON files with automatic processing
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
                    disabled={uploadMutation.isPending}
                    className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all duration-300 py-3 text-base font-semibold"
                  >
                    {uploadMutation.isPending ? (
                      <>
                        <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full mr-3" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Upload className="w-5 h-5 mr-3" />
                        Choose JSON File
                      </>
                    )}
                  </Button>
                  {uploadingFile && (
                    <p className="text-xs text-gray-500 mt-2">
                      Uploading: {uploadingFile.name}
                    </p>
                  )}
                </div>

                <div className="mt-6">
                  <h4 className="font-medium text-sm mb-3">How to get your data:</h4>
                  <ol className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
                    <li>1. Go to Hinge Settings → Account → Download My Data</li>
                    <li>2. Wait for the email with your data export</li>
                    <li>3. Extract the ZIP file and find matches.json</li>
                    <li>4. Upload that file here</li>
                  </ol>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          /* Dashboard Section */
          <div className="space-y-6">
            {/* Header with Update Button */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  Your dating journey visualized
                </h2>
                {processedStats && (
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {processedStats.totalInteractions.toLocaleString()} total interactions
                  </p>
                )}
                <Badge className="mt-1 text-xs bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                  v3.3 • Corrected Initiation & Message Bubbles
                </Badge>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleUpdateData}
                className="flex items-center space-x-1"
              >
                <Upload className="w-4 h-4" />
                <span className="text-xs">Upload New</span>
              </Button>
            </div>

            {/* Main Stats Grid */}
            {processedStats && (
              <div className="grid grid-cols-2 gap-4">
                <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between mb-3">
                      <div className="p-2 bg-white/20 rounded-lg">
                        <Heart className="w-5 h-5" />
                      </div>
                      <div className="text-xs opacity-75 bg-white/10 px-2 py-1 rounded-full">
                        Matches
                      </div>
                    </div>
                    <div className="text-2xl font-bold mb-1">
                      {processedStats.totalMatches.toLocaleString()}
                    </div>
                    <p className="text-xs opacity-80">Total connections made</p>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between mb-3">
                      <div className="p-2 bg-white/20 rounded-lg">
                        <MessageCircle className="w-5 h-5" />
                      </div>
                      <div className="text-xs opacity-75 bg-white/10 px-2 py-1 rounded-full">
                        Chats
                      </div>
                    </div>
                    <div className="text-2xl font-bold mb-1">
                      {processedStats.totalConversations}
                    </div>
                    <p className="text-xs opacity-80">Active conversations</p>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between mb-3">
                      <div className="p-2 bg-white/20 rounded-lg">
                        <TrendingUp className="w-5 h-5" />
                      </div>
                      <div className="text-xs opacity-75 bg-white/10 px-2 py-1 rounded-full">
                        Rate
                      </div>
                    </div>
                    <div className="text-2xl font-bold mb-1">
                      {processedStats.successRate.toFixed(1)}%
                    </div>
                    <p className="text-xs opacity-80">Success rate</p>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-orange-500 to-red-500 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between mb-3">
                      <div className="p-2 bg-white/20 rounded-lg">
                        <BarChart className="w-5 h-5" />
                      </div>
                      <div className="text-xs opacity-75 bg-white/10 px-2 py-1 rounded-full">
                        Avg
                      </div>
                    </div>
                    <div className="text-2xl font-bold mb-1">
                      {processedStats.avgMessages.toFixed(1)}
                    </div>
                    <p className="text-xs opacity-80">Messages per chat</p>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Tab Navigation */}
            <div className="flex space-x-1 bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
              <Button variant="ghost" size="sm" className="flex-1 bg-white dark:bg-gray-700 shadow-sm">
                Overview
              </Button>
              <Button variant="ghost" size="sm" className="flex-1 text-gray-600 dark:text-gray-400">
                Initiation
              </Button>
              <Button variant="ghost" size="sm" className="flex-1 text-gray-600 dark:text-gray-400">
                Insights
              </Button>
            </div>

            {/* Conversation Previews - Free (3 conversations) */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Recent Conversations
              </h3>
              
              {conversations.slice(0, 3).map((conv, index) => (
                <Card 
                  key={index} 
                  className="cursor-pointer hover:shadow-lg transition-all duration-300 border-0 shadow-md bg-white dark:bg-slate-800 hover:scale-[1.02]"
                  onClick={() => {
                    setSelectedConversation(conv);
                    setShowConversationModal(true);
                  }}
                >
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
                          <MessageCircle className="w-5 h-5 text-white" />
                        </div>
                        <h4 className="font-semibold text-slate-900 dark:text-white">
                          {conv.matchName || `Match ${index + 1}`}
                        </h4>
                      </div>
                      <Badge className="bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 border border-blue-200 dark:border-blue-700">
                        {conv.messages?.length || 0} msgs
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2 mb-3">
                      {conv.lastMessage || "No messages yet"}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-500 bg-slate-50 dark:bg-slate-700 px-2 py-1 rounded-full">
                        {conv.duration || "0.0h"} duration
                      </span>
                      <span className="text-xs text-slate-500">
                        {conv.lastMessageDate || "No date"}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {/* Premium Conversations Locked */}
              {conversations.length > 3 && (
                <Card className="relative">
                  <CardContent className="p-4 opacity-50">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-gray-900 dark:text-white">
                        {conversations.length - 3} More Conversations
                      </h4>
                      <Lock className="w-4 h-4 text-gray-500" />
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Unlock detailed conversation analysis and view all your matches
                    </p>
                  </CardContent>
                  <div className="absolute inset-0 bg-gradient-to-r from-pink-500/10 to-purple-500/10 backdrop-blur-[1px] rounded-lg flex items-center justify-center">
                    <Link href="/subscribe">
                      <Button className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700">
                        <Lock className="w-4 h-4 mr-2" />
                        Upgrade to Premium
                      </Button>
                    </Link>
                  </div>
                </Card>
              )}
            </div>

            {/* Who Liked First Chart */}
            {processedStats && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Who Liked First</CardTitle>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Analysis of initial like patterns
                  </p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Simple pie chart representation */}
                    <div className="flex items-center justify-center">
                      <div className="relative w-32 h-32">
                        <div className="absolute inset-0 rounded-full" style={{
                          background: `conic-gradient(#3b82f6 0deg ${(processedStats.youLikedFirst / (processedStats.youLikedFirst + processedStats.theyLikedFirst)) * 360}deg, #ef4444 ${(processedStats.youLikedFirst / (processedStats.youLikedFirst + processedStats.theyLikedFirst)) * 360}deg 360deg)`
                        }}></div>
                        <div className="absolute inset-2 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center">
                          <div className="text-center">
                            <div className="text-lg font-bold">
                              {Math.round((processedStats.youLikedFirst / (processedStats.youLikedFirst + processedStats.theyLikedFirst)) * 100)}%
                            </div>
                            <div className="text-xs text-gray-500">You</div>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-center">
                      <div>
                        <div className="text-lg font-bold text-blue-600">
                          {processedStats.youLikedFirst}
                        </div>
                        <div className="text-xs text-gray-600 dark:text-gray-400">
                          You Liked → You Messaged
                        </div>
                      </div>
                      <div>
                        <div className="text-lg font-bold text-red-500">
                          {processedStats.theyLikedFirst}
                        </div>
                        <div className="text-xs text-gray-600 dark:text-gray-400">
                          They Liked → They Messaged
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>

      {/* Conversation Detail Modal */}
      <Dialog open={showConversationModal} onOpenChange={setShowConversationModal}>
        <DialogContent className="max-w-sm mx-auto max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <MessageCircle className="w-5 h-5 text-blue-500" />
                <DialogTitle>Conversation Deep Dive</DialogTitle>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowConversationModal(false)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Detailed analysis of your {selectedConversation?.messages?.length || 0} conversations with enhanced message visualization
            </p>
          </DialogHeader>
          
          {selectedConversation && (
            <div className="space-y-4">
              {selectedConversation.messages?.slice(0, isPremium ? undefined : 5).map((message: any, index: number) => (
                <div key={index} className={`p-3 rounded-lg ${
                  message.sender === 'You' 
                    ? 'bg-blue-500 text-white ml-8' 
                    : 'bg-gray-200 dark:bg-gray-700 mr-8'
                }`}>
                  <div className="text-xs opacity-75 mb-1">
                    {message.sender} • {message.timestamp || 'No timestamp'}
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

      {/* Hidden file input for data updates */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        onChange={handleFileUpload}
        className="hidden"
      />
    </div>
  );
}