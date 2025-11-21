import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Brain, Send, User, Bot, Loader2, MessageCircle, Heart, TrendingUp, Users, Lightbulb, Star, BarChart3, PieChart as PieChartIcon } from "lucide-react";
import { LocalDataStorage } from "@/lib/localDataStorage";
import { Progress } from "@/components/ui/progress";
import { ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

interface ChatMessage {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: Date;
}

interface LikeData {
  name: string;
  value: number;
  color: string;
}

interface HingeAnalytics {
  totalMatches: number;
  totalConversations: number;
  successRate: number;
  likesToMatches: number;
  avgMessagesPerConversation: number;
  youLikedFirst?: number;
  theyLikedFirst?: number;
}

export default function Insights() {
  const [localHingeData, setLocalHingeData] = useState<any>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const loadData = async () => {
      const data = LocalDataStorage.getHingeData();
      if (data && data.rawData) {
        // Extract analytics from raw data
        const rawData = typeof data.rawData === 'string' ? JSON.parse(data.rawData) : data.rawData;
        const analytics = rawData.analytics || {
          totalMatches: 0,
          totalConversations: 0,
          successRate: 0,
          likesToMatches: 0,
          avgMessagesPerConversation: 0,
          youLikedFirst: 0,
          theyLikedFirst: 0
        };
        
        const processedData = { ...data, analytics };
        setLocalHingeData(processedData);
        
        setMessages([{
          id: '1',
          content: `Hi! I've analyzed your ${analytics.totalMatches} matches and ${analytics.totalConversations} conversations. I'm here to help you understand your dating patterns and improve your success rate. What would you like to know?`,
          role: 'assistant',
          timestamp: new Date()
        }]);
      } else {
        setLocalHingeData(null);
        setMessages([{
          id: '1',
          content: "Hi! I'm your AI dating coach. Upload your Hinge data first, then I can provide personalized insights about your dating patterns and give you actionable advice to improve your success rate.",
          role: 'assistant',
          timestamp: new Date()
        }]);
      }
    };
    loadData();
  }, []);

  const handleSendMessage = async () => {
    if (!newMessage.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      content: newMessage,
      role: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    const messageToSend = newMessage;
    setNewMessage('');
    setIsLoading(true);

    try {
      // Create context from local data
      const context = localHingeData ? 
        `User has ${localHingeData.analytics.totalMatches} total matches, ${localHingeData.analytics.totalConversations} conversations, with ${localHingeData.analytics.successRate}% success rate. They get ${localHingeData.analytics.likesToMatches} likes for every match. Average messages per conversation: ${localHingeData.analytics.avgMessagesPerConversation}.` :
        "User hasn't uploaded Hinge data yet.";

      const response = await fetch('/api/ai-chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          message: messageToSend,
          context: context
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'AI chat failed');
      }

      const data = await response.json();
      const assistantMessage: ChatMessage = {
        id: Date.now().toString(),
        content: data.response,
        role: 'assistant',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, assistantMessage]);

    } catch (error: any) {
      toast({
        title: "AI Chat Error",
        description: error.message || "Failed to get AI response. Please check your connection and try again.",
        variant: "destructive",
      });
    }
    setIsLoading(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setNewMessage(suggestion);
  };

  const suggestedQuestions = [
    "What does my success rate tell me?",
    "How can I improve my conversation starters?",
    "Am I being too picky with my likes?",
    "What patterns do you see in my matches?"
  ];

  // Generate "Who Liked First" chart data
  const likeData: LikeData[] = localHingeData ? [
    { 
      name: 'You Liked First', 
      value: localHingeData.analytics.youLikedFirst || 0, 
      color: '#FF89A7' 
    },
    { 
      name: 'They Liked First', 
      value: localHingeData.analytics.theyLikedFirst || 0, 
      color: '#6366F1' 
    }
  ] : [];

  const totalLikes = likeData.reduce((acc, item) => acc + item.value, 0);
  const youLikedFirstPercentage = totalLikes > 0 ? Math.round((likeData[0]?.value || 0) / totalLikes * 100) : 0;

  if (!localHingeData) {
    return (
      <div className="min-h-screen bg-background pb-20">
        <div className="max-w-sm mx-auto px-4 py-6">
          {/* Header */}
          <div className="mb-6">
            <div className="flex items-center space-x-2 mb-2">
              <Brain className="w-6 h-6 text-primary" />
              <h1 className="text-2xl font-bold text-foreground">
                AI Insights
              </h1>
            </div>
            <p className="text-sm text-muted-foreground">
              Get AI-powered insights about your dating patterns
            </p>
          </div>

          {/* AI Chat */}
          <Card className="h-[600px] flex flex-col">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <Bot className="w-5 h-5 text-primary" />
                Dating Coach AI
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col p-4">
              <ScrollArea className="flex-1 mb-4">
                <div className="space-y-4">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[80%] px-3 py-2 rounded-lg text-sm ${
                          message.role === 'user'
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted text-muted-foreground'
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          {message.role === 'assistant' && (
                            <Bot className="w-4 h-4 mt-0.5 text-primary flex-shrink-0" />
                          )}
                          <span>{message.content}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                  {isLoading && (
                    <div className="flex justify-start">
                      <div className="bg-muted px-3 py-2 rounded-lg">
                        <div className="flex items-center gap-2">
                          <Bot className="w-4 h-4 text-primary" />
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span className="text-sm text-muted-foreground">Thinking...</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </ScrollArea>

              {/* Suggested Questions */}
              {!isLoading && (
                <div className="mb-4">
                  <p className="text-xs text-muted-foreground mb-2">Try asking:</p>
                  <div className="grid grid-cols-1 gap-1">
                    {suggestedQuestions.slice(0, 2).map((question) => (
                      <Button
                        key={question}
                        variant="outline"
                        size="sm"
                        className="text-xs h-8 justify-start"
                        onClick={() => handleSuggestionClick(question)}
                      >
                        {question}
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              {/* Input */}
              <div className="flex gap-2">
                <Input
                  placeholder="Ask me anything about dating..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  disabled={isLoading}
                  className="flex-1"
                />
                <Button 
                  onClick={handleSendMessage} 
                  disabled={isLoading || !newMessage.trim()}
                  size="icon"
                  className="shrink-0"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="max-w-sm mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center space-x-2 mb-2">
            <Brain className="w-6 h-6 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">
              AI Insights
            </h1>
          </div>
          <p className="text-sm text-muted-foreground">
            Get AI-powered insights about your dating patterns
          </p>
        </div>

        {/* Enhanced Data Insights */}
        <div className="space-y-4 mb-6">
          {/* Who Liked First Chart */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Heart className="w-5 h-5 text-primary" />
                Who Liked First
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Analysis of initial like patterns
              </p>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center mb-4">
                <div className="relative">
                  <ResponsiveContainer width={120} height={120}>
                    <PieChart>
                      <Pie
                        data={likeData}
                        cx="50%"
                        cy="50%"
                        innerRadius={30}
                        outerRadius={50}
                        dataKey="value"
                      >
                        {likeData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-foreground">{youLikedFirstPercentage}%</div>
                      <div className="text-xs text-muted-foreground">You</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-primary"></div>
                    <span className="text-sm">You Liked → You Messaged</span>
                  </div>
                  <div className="text-sm font-semibold">{likeData[0]?.value || 0}</div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                    <span className="text-sm">They Liked → They Messaged</span>
                  </div>
                  <div className="text-sm font-semibold">{likeData[1]?.value || 0}</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Key Metrics */}
          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-4 h-4 text-green-500" />
                  <span className="text-sm font-medium">Success Rate</span>
                </div>
                <div className="text-2xl font-bold text-foreground mb-1">
                  {localHingeData.analytics.successRate}%
                </div>
                <Progress value={localHingeData.analytics.successRate} className="h-2" />
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <MessageCircle className="w-4 h-4 text-purple-500" />
                  <span className="text-sm font-medium">Avg Messages</span>
                </div>
                <div className="text-2xl font-bold text-foreground mb-1">
                  {localHingeData.analytics.avgMessagesPerConversation || 0}
                </div>
                <p className="text-xs text-muted-foreground">Per conversation</p>
              </CardContent>
            </Card>
          </div>

          {/* AI Tips Preview */}
          <Card className="border-primary/20">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <Lightbulb className="w-5 h-5 text-primary" />
                <span className="font-semibold text-foreground">Quick AI Tip</span>
                <Star className="w-4 h-4 text-yellow-500" />
              </div>
              <p className="text-sm text-muted-foreground">
                {youLikedFirstPercentage > 70 
                  ? "You're initiating most conversations! Try being more selective to improve your match quality."
                  : "Great balance in who initiates! This shows mutual interest patterns."
                }
              </p>
            </CardContent>
          </Card>
        </div>

        {/* AI Chat */}
        <Card className="h-[400px] flex flex-col">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg flex items-center gap-2">
              <Bot className="w-5 h-5 text-primary" />
              Dating Coach AI
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col p-4">
            <ScrollArea className="flex-1 mb-4">
              <div className="space-y-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] px-3 py-2 rounded-lg text-sm ${
                        message.role === 'user'
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        {message.role === 'assistant' && (
                          <Bot className="w-4 h-4 mt-0.5 text-primary flex-shrink-0" />
                        )}
                        <span>{message.content}</span>
                      </div>
                    </div>
                  </div>
                ))}
                {isLoading && (
                  <div className="flex justify-start">
                    <div className="bg-muted px-3 py-2 rounded-lg">
                      <div className="flex items-center gap-2">
                        <Bot className="w-4 h-4 text-primary" />
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span className="text-sm text-muted-foreground">Thinking...</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>

            {/* Input */}
            <div className="flex gap-2">
              <Input
                placeholder="Ask about your dating patterns..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                disabled={isLoading}
                className="flex-1"
              />
              <Button 
                onClick={handleSendMessage} 
                disabled={isLoading || !newMessage.trim()}
                size="icon"
                className="shrink-0"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}