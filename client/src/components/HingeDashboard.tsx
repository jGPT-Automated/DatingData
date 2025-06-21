import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import {
  Heart, MessageCircle, Users, TrendingUp, Calendar, Clock, Zap,
  Upload, Crown, Sun, Moon, Menu, Settings, BarChart3, Activity,
  Lightbulb, Microscope, Plus, Eye, ArrowUp, ArrowRight
} from 'lucide-react';
import PaywallOverlay from './PaywallOverlay';
import { HingeDataProcessor } from '@/lib/hingeDataProcessor';
import { useSubscription } from '@/hooks/useSubscription';

export default function HingeDashboard() {
  const [isDark, setIsDark] = useState(true);
  const [jsonData, setJsonData] = useState(null);
  const [processedData, setProcessedData] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [activeTab, setActiveTab] = useState('overview');
  const { toast } = useToast();

  const processor = useMemo(() => new HingeDataProcessor(), []);
  const { data: user, isPremium } = useSubscription();

  // Load demo data from attached assets if available
  useEffect(() => {
    const loadDemoData = async () => {
      try {
        // Try to load from the original attached file
        const demoData = [
          // Sample demo data structure matching the expected format
          {
            match: [{ timestamp: "2023-01-15T10:30:00Z" }],
            like: [{ timestamp: "2023-01-15T10:29:00Z", comment: "Great smile!" }],
            chats: [
              { timestamp: "2023-01-15T11:00:00Z", body: "Hi there! How's your day going?" },
              { timestamp: "2023-01-15T11:30:00Z", body: "Hey! It's going well, thanks for asking. How about yours?" }
            ]
          },
          {
            match: [{ timestamp: "2023-01-20T14:20:00Z" }],
            chats: [
              { timestamp: "2023-01-20T15:00:00Z", body: "I saw you like hiking! What's your favorite trail?" },
              { timestamp: "2023-01-20T15:45:00Z", body: "I love the trails in the nearby national park. Do you have any recommendations?" }
            ]
          }
          // Add more demo entries to reach meaningful numbers
        ];
        
        // Generate more demo data
        for (let i = 0; i < 100; i++) {
          const hasMatch = Math.random() > 0.3;
          const hasLike = Math.random() > 0.1;
          const hasChats = hasMatch && Math.random() > 0.6;
          
          const entry: any = {};
          
          if (hasLike) {
            entry.like = [{
              timestamp: new Date(2022, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toISOString(),
              comment: Math.random() > 0.5 ? "Nice photo!" : ""
            }];
          }
          
          if (hasMatch) {
            entry.match = [{
              timestamp: new Date(2022, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toISOString()
            }];
          }
          
          if (hasChats) {
            const messageCount = Math.floor(Math.random() * 10) + 1;
            entry.chats = [];
            for (let j = 0; j < messageCount; j++) {
              entry.chats.push({
                timestamp: new Date(2022, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toISOString(),
                body: `Sample message ${j + 1}`
              });
            }
          }
          
          demoData.push(entry);
        }
        
        setJsonData(demoData);
        processor.loadJsonData(demoData);
        const processed = processor.processAllData();
        setProcessedData(processed);
      } catch (err) {
        console.log('No demo data available, will wait for user upload');
      }
    };
    
    loadDemoData();
  }, [processor]);

  const toggleTheme = () => {
    setIsDark(!isDark);
    document.documentElement.classList.toggle('dark');
    document.documentElement.classList.toggle('light');
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    setError(null);
    setUploadProgress(0);

    try {
      const text = await file.text();
      setUploadProgress(50);
      
      const data = JSON.parse(text);
      setJsonData(data);
      
      processor.loadJsonData(data);
      const processed = processor.processAllData();
      setProcessedData(processed);
      
      setUploadProgress(100);
      toast({
        title: "Data processed successfully! 🎉",
        description: `Loaded ${processed.summaryStats.totalEntries} entries with ${processed.summaryStats.totalMatches} matches.`,
      });
    } catch (err: any) {
      setError(err.message);
      toast({
        title: "Upload failed",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
      setTimeout(() => setUploadProgress(0), 2000);
    }
  };

  const stats = processedData?.summaryStats;

  const conversionData = stats ? [
    { name: 'Likes Sent', value: stats.totalLikes, color: '#6366F1', percentage: 100 },
    { name: 'Matches', value: stats.totalMatches, color: '#8B5CF6', percentage: (stats.totalMatches / stats.totalLikes) * 100 },
    { name: 'Conversations', value: stats.totalConversations, color: '#F97316', percentage: (stats.totalConversations / stats.totalMatches) * 100 },
  ] : [];

  const activityData = processedData?.entries ? 
    processedData.entries
      .filter(e => e.matchDate)
      .reduce((acc: any[], entry) => {
        const month = entry.matchDate.toISOString().substring(0, 7);
        const existing = acc.find(a => a.month === month);
        if (existing) {
          existing.matches += 1;
        } else {
          acc.push({ month, matches: 1 });
        }
        return acc;
      }, [])
      .sort((a, b) => a.month.localeCompare(b.month)) : [];

  return (
    <div className="min-h-screen">
      {/* Background Effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-primary rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
        <div className="absolute top-3/4 right-1/4 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
        <div className="absolute bottom-1/4 left-1/2 w-80 h-80 bg-orange-500 rounded-full mix-blend-multiply filter blur-xl opacity-10 animate-pulse"></div>
      </div>

      {/* Header */}
      <header className="relative z-50 backdrop-blur-md bg-background/50 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo and Brand */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 premium-gradient rounded-xl flex items-center justify-center premium-glow">
                  <Heart className="text-white text-lg" />
                </div>
                <div>
                  <h1 className="text-xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                    Hinge Insights
                  </h1>
                  <p className="text-xs text-muted-foreground">Premium Dating Analytics</p>
                </div>
              </div>
            </div>

            {/* Navigation */}
            <nav className="hidden md:flex space-x-8">
              <button 
                onClick={() => setActiveTab('overview')}
                className={activeTab === 'overview' ? 'text-primary font-medium' : 'text-muted-foreground hover:text-foreground transition-colors'}
              >
                Dashboard
              </button>
              <button 
                onClick={() => setActiveTab('timeline')}
                className={activeTab === 'timeline' ? 'text-primary font-medium' : 'text-muted-foreground hover:text-foreground transition-colors'}
              >
                Timeline
              </button>
              <button 
                onClick={() => setActiveTab('insights')}
                className={activeTab === 'insights' ? 'text-primary font-medium' : 'text-muted-foreground hover:text-foreground transition-colors'}
              >
                Insights
              </button>
            </nav>

            {/* User Controls */}
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm" onClick={toggleTheme}>
                {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </Button>
              
              {!isPremium && (
                <Button className="premium-gradient premium-glow font-medium hover:scale-105 transition-transform">
                  <Crown className="w-4 h-4 mr-2" />
                  Upgrade
                </Button>
              )}

              <div className="w-8 h-8 bg-gradient-to-r from-orange-400 to-pink-400 rounded-full"></div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Upload Section */}
        {!processedData && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <Card className="glass-card">
              <CardHeader className="text-center">
                <CardTitle className="text-2xl">Welcome to Hinge Insights! 👋</CardTitle>
                <CardDescription>
                  Upload your Hinge data export to get started with personalized analytics
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex flex-col items-center space-y-4">
                  <div className="w-full max-w-md">
                    <Label htmlFor="file-upload" className="block text-sm font-medium mb-2">
                      Select your Hinge JSON file
                    </Label>
                    <Input
                      id="file-upload"
                      type="file"
                      accept=".json"
                      onChange={handleFileUpload}
                      disabled={isProcessing}
                      className="cursor-pointer"
                    />
                  </div>
                  
                  {isProcessing && (
                    <div className="w-full max-w-md space-y-2">
                      <Progress value={uploadProgress} className="w-full" />
                      <p className="text-sm text-muted-foreground text-center">
                        Processing your data... {uploadProgress}%
                      </p>
                    </div>
                  )}
                  
                  {error && (
                    <Alert variant="destructive" className="max-w-md">
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}
                </div>
                
                <div className="text-center text-sm text-muted-foreground">
                  <p>Don't have your data yet? <a href="https://hingeapp.zendesk.com" className="text-primary hover:underline">Learn how to export it</a></p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Dashboard Content */}
        {processedData && (
          <>
            {/* Welcome Section */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8"
            >
              <Card className="glass-card">
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                    <div>
                      <h2 className="text-2xl font-bold mb-2">Welcome back! 👋</h2>
                      <p className="text-muted-foreground">Here's your dating journey overview</p>
                    </div>
                    <div className="mt-4 md:mt-0 flex items-center space-x-4">
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground">Last updated</p>
                        <p className="font-medium">Just now</p>
                      </div>
                      <Button variant="outline" size="sm" className="premium-glow">
                        <BarChart3 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
              <div className="glass-card rounded-2xl p-2">
                <TabsList className="grid w-full grid-cols-4 bg-transparent">
                  <TabsTrigger value="overview" className="flex items-center gap-2 data-[state=active]:bg-primary/20">
                    <BarChart3 className="w-4 h-4" />
                    <span className="hidden sm:inline">Overview</span>
                  </TabsTrigger>
                  <TabsTrigger value="timeline" className="flex items-center gap-2 data-[state=active]:bg-primary/20">
                    <Calendar className="w-4 h-4" />
                    <span className="hidden sm:inline">Timeline</span>
                  </TabsTrigger>
                  <TabsTrigger value="insights" className="flex items-center gap-2 data-[state=active]:bg-primary/20">
                    <Lightbulb className="w-4 h-4" />
                    <span className="hidden sm:inline">AI Insights</span>
                    <Badge className="premium-gradient text-xs">PRO</Badge>
                  </TabsTrigger>
                  <TabsTrigger value="detailed" className="flex items-center gap-2 data-[state=active]:bg-primary/20">
                    <Microscope className="w-4 h-4" />
                    <span className="hidden sm:inline">Detailed</span>
                    <Badge className="premium-gradient text-xs">PRO</Badge>
                  </TabsTrigger>
                </TabsList>
              </div>

              {/* Overview Tab */}
              <TabsContent value="overview" className="space-y-8">
                {/* Key Metrics */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0 }}
                  >
                    <Card className="glass-card hover:border-primary/50 transition-all group">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <div className="p-3 bg-primary/20 rounded-xl group-hover:bg-primary/30 transition-all">
                            <Users className="text-primary text-xl" />
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-muted-foreground">Total</p>
                            <p className="text-2xl font-bold">{stats?.totalEntries.toLocaleString()}</p>
                          </div>
                        </div>
                        <p className="text-muted-foreground">Interactions</p>
                        <div className="mt-2 flex items-center text-green-400 text-sm">
                          <ArrowUp className="w-4 h-4 mr-1" />
                          <span>Active profile</span>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                  >
                    <Card className="glass-card hover:border-purple-500/50 transition-all group">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <div className="p-3 bg-purple-500/20 rounded-xl group-hover:bg-purple-500/30 transition-all">
                            <Heart className="text-purple-400 text-xl" />
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-muted-foreground">Matches</p>
                            <p className="text-2xl font-bold">{stats?.totalMatches.toLocaleString()}</p>
                          </div>
                        </div>
                        <p className="text-muted-foreground">{((stats?.totalMatches / stats?.totalEntries) * 100).toFixed(1)}% match rate</p>
                        <div className="mt-2 flex items-center text-purple-400 text-sm">
                          <span className="mr-1">%</span>
                          <span>High conversion</span>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    <Card className="glass-card hover:border-orange-500/50 transition-all group">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <div className="p-3 bg-orange-500/20 rounded-xl group-hover:bg-orange-500/30 transition-all">
                            <MessageCircle className="text-orange-400 text-xl" />
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-muted-foreground">Conversations</p>
                            <p className="text-2xl font-bold">{stats?.totalConversations.toLocaleString()}</p>
                          </div>
                        </div>
                        <p className="text-muted-foreground">{((stats?.totalConversations / stats?.totalMatches) * 100).toFixed(1)}% of matches</p>
                        <div className="mt-2 flex items-center text-orange-400 text-sm">
                          <MessageCircle className="w-4 h-4 mr-1" />
                          <span>{stats?.avgMessagesPerConversation.toFixed(1)} avg messages</span>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                  >
                    <Card className="glass-card hover:border-green-500/50 transition-all group">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <div className="p-3 bg-green-500/20 rounded-xl group-hover:bg-green-500/30 transition-all">
                            <TrendingUp className="text-green-400 text-xl" />
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-muted-foreground">Success Rate</p>
                            <p className="text-2xl font-bold">{stats?.likeToMatchRate.toFixed(1)}%</p>
                          </div>
                        </div>
                        <p className="text-muted-foreground">Like to match</p>
                        <div className="mt-2 flex items-center text-green-400 text-sm">
                          <span className="mr-1">⭐</span>
                          <span>Excellent performance</span>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                </div>

                {/* Charts Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Conversion Funnel */}
                  <Card className="glass-card">
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        Conversion Funnel
                        <Button variant="ghost" size="sm">
                          <Eye className="w-4 h-4" />
                        </Button>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {conversionData.map((item, index) => (
                          <motion.div
                            key={item.name}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="relative"
                          >
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-muted-foreground">{item.name}</span>
                              <span className="font-medium">{item.value.toLocaleString()} ({item.percentage.toFixed(1)}%)</span>
                            </div>
                            <div className="w-full bg-muted/20 rounded-full h-3">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${item.percentage}%` }}
                                transition={{ delay: index * 0.1 + 0.5, duration: 0.8 }}
                                className="h-3 rounded-full"
                                style={{ backgroundColor: item.color }}
                              />
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Activity Chart */}
                  <Card className="glass-card">
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        Activity Over Time
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm" className="text-xs">Monthly</Button>
                        </div>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={activityData}>
                            <defs>
                              <linearGradient id="activityGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#6366F1" stopOpacity={0.8}/>
                                <stop offset="95%" stopColor="#6366F1" stopOpacity={0.1}/>
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                            <XAxis dataKey="month" stroke="#9CA3AF" />
                            <YAxis stroke="#9CA3AF" />
                            <Tooltip 
                              contentStyle={{ 
                                backgroundColor: 'rgba(17, 24, 39, 0.8)',
                                border: '1px solid rgba(99, 102, 241, 0.2)',
                                borderRadius: '8px'
                              }}
                            />
                            <Area
                              type="monotone"
                              dataKey="matches"
                              stroke="#6366F1"
                              fillOpacity={1}
                              fill="url(#activityGradient)"
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Recent Activity */}
                <Card className="glass-card">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      Recent Activity
                      <Button variant="ghost" className="text-primary hover:text-primary/80">
                        View All <ArrowRight className="w-4 h-4 ml-1" />
                      </Button>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {processedData.entries.slice(0, 3).map((entry, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="flex items-center space-x-4 p-4 bg-background/50 rounded-xl"
                        >
                          <div className="w-10 h-10 bg-gradient-to-r from-green-400 to-emerald-400 rounded-full flex items-center justify-center">
                            <Heart className="text-white text-sm" />
                          </div>
                          <div className="flex-1">
                            <p className="font-medium">
                              {entry.hasMatch ? 'New match' : entry.hasLike ? 'Like sent' : 'Profile view'}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {entry.matchDate ? entry.matchDate.toLocaleDateString() : 'Recent'} • 
                              {entry.hasChats ? ` ${entry.userMessageCount} messages` : ' No conversation yet'}
                            </p>
                          </div>
                          <div className="text-green-400 text-sm font-medium">
                            {entry.hasMatch ? '+1 Match' : entry.hasLike ? 'Liked' : 'Viewed'}
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Timeline Tab */}
              <TabsContent value="timeline">
                <Card className="glass-card">
                  <CardHeader>
                    <CardTitle>Dating Journey Timeline</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-12 text-muted-foreground">
                      <Calendar className="w-16 h-16 mx-auto mb-4 opacity-50" />
                      <p>Timeline visualization coming soon...</p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* AI Insights Tab (Premium) */}
              <TabsContent value="insights">
                <div className="relative">
                  {/* Preview Content (blurred for non-premium users) */}
                  <div className={!isPremium ? "paywall-blur" : ""}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Card className="glass-card">
                        <CardHeader>
                          <CardTitle>AI-Powered Insights</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="flex items-center space-x-3">
                            <Activity className="text-primary" />
                            <span>Your optimal messaging time is 8-10 PM</span>
                          </div>
                          <div className="flex items-center space-x-3">
                            <TrendingUp className="text-green-400" />
                            <span>Weekend activity increases matches by 34%</span>
                          </div>
                          <div className="flex items-center space-x-3">
                            <Lightbulb className="text-yellow-400" />
                            <span>Your conversation style analysis</span>
                          </div>
                        </CardContent>
                      </Card>
                      
                      <Card className="glass-card">
                        <CardHeader>
                          <CardTitle>Personalized Recommendations</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="p-4 bg-primary/10 rounded-xl">
                            <p className="font-medium text-primary">Profile Optimization</p>
                            <p className="text-sm text-muted-foreground">Add 2 more photos to increase matches by 23%</p>
                          </div>
                          <div className="p-4 bg-green-500/10 rounded-xl">
                            <p className="font-medium text-green-400">Conversation Tips</p>
                            <p className="text-sm text-muted-foreground">Ask open-ended questions early</p>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </div>

                  {/* Paywall Overlay */}
                  <PaywallOverlay
                    isVisible={!isPremium}
                    title="Unlock AI Insights"
                    description="Get personalized recommendations, advanced analytics, and AI-powered insights to improve your dating success."
                    features={[
                      "Personalized dating recommendations",
                      "Advanced conversation analysis",
                      "Profile optimization suggestions"
                    ]}
                  />
                </div>
              </TabsContent>

              {/* Detailed Analysis Tab (Premium) */}
              <TabsContent value="detailed">
                <div className="relative">
                  {/* Preview Content (blurred for non-premium users) */}
                  <div className={!isPremium ? "paywall-blur" : ""}>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      <Card className="glass-card">
                        <CardHeader>
                          <CardTitle className="text-lg">Message Pattern Analysis</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="h-32 bg-gradient-to-r from-primary/20 to-purple-500/20 rounded-xl flex items-center justify-center">
                            <BarChart3 className="w-8 h-8 text-muted-foreground" />
                          </div>
                        </CardContent>
                      </Card>
                      
                      <Card className="glass-card">
                        <CardHeader>
                          <CardTitle className="text-lg">Response Time Optimization</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="h-32 bg-gradient-to-r from-green-500/20 to-blue-500/20 rounded-xl flex items-center justify-center">
                            <Clock className="w-8 h-8 text-muted-foreground" />
                          </div>
                        </CardContent>
                      </Card>
                      
                      <Card className="glass-card">
                        <CardHeader>
                          <CardTitle className="text-lg">Success Rate by Day</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="h-32 bg-gradient-to-r from-orange-500/20 to-red-500/20 rounded-xl flex items-center justify-center">
                            <TrendingUp className="w-8 h-8 text-muted-foreground" />
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </div>

                  {/* Paywall Overlay */}
                  <PaywallOverlay
                    isVisible={!isPremium}
                    title="Detailed Analytics"
                    description="Dive deep into your dating data with advanced analytics, message pattern analysis, and success optimization tools."
                    features={[
                      "Message pattern analysis",
                      "Response time optimization",
                      "Success rate breakdowns"
                    ]}
                    icon={<Microscope className="w-8 h-8 text-white" />}
                  />
                </div>
              </TabsContent>
            </Tabs>
          </>
        )}
      </main>

      {/* Floating Action Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <Button className="w-14 h-14 premium-gradient rounded-full shadow-2xl premium-glow hover:scale-110 transition-transform">
          <Plus className="w-6 h-6 text-white" />
        </Button>
      </div>

      {/* Mobile Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-background/80 backdrop-blur-md border-t border-border md:hidden z-40">
        <div className="flex items-center justify-around py-2">
          <button 
            onClick={() => setActiveTab('overview')}
            className={`flex flex-col items-center py-2 px-4 ${activeTab === 'overview' ? 'text-primary' : 'text-muted-foreground'}`}
          >
            <BarChart3 className="text-lg mb-1" />
            <span className="text-xs">Overview</span>
          </button>
          <button 
            onClick={() => setActiveTab('timeline')}
            className={`flex flex-col items-center py-2 px-4 ${activeTab === 'timeline' ? 'text-primary' : 'text-muted-foreground'}`}
          >
            <Calendar className="text-lg mb-1" />
            <span className="text-xs">Timeline</span>
          </button>
          <button 
            onClick={() => setActiveTab('insights')}
            className={`flex flex-col items-center py-2 px-4 ${activeTab === 'insights' ? 'text-primary' : 'text-muted-foreground'}`}
          >
            <Lightbulb className="text-lg mb-1" />
            <span className="text-xs">Insights</span>
          </button>
          <button className="flex flex-col items-center py-2 px-4 text-muted-foreground">
            <Settings className="text-lg mb-1" />
            <span className="text-xs">Settings</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
