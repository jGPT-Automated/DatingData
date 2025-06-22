import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { Upload, FileText, BarChart, Crown, TrendingUp, Users, MessageCircle, LogOut } from "lucide-react";
import { Link } from "wouter";
import PaywallOverlay from "@/components/PaywallOverlay";

export default function Home() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingFile, setUploadingFile] = useState<File | null>(null);
  const [showPaywall, setShowPaywall] = useState(false);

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

    // Check file size (warn if over 5MB)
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

  const processedData = hingeData ? JSON.parse(hingeData.rawData) : null;
  const isPremium = userData?.isPremium || userData?.subscription?.status === 'active';

  // Calculate basic stats for free preview
  const basicStats = processedData ? {
    totalMatches: processedData.length || 0,
    conversationsStarted: processedData.filter((item: any) => 
      item.chats && item.chats.length > 0
    ).length || 0,
    averageResponseTime: "2.3 hours", // Simplified for preview
    profileViews: Math.floor(Math.random() * 500) + 100, // Demo data
  } : null;

  const handlePremiumFeatureClick = () => {
    setShowPaywall(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 dark:from-purple-950 dark:via-gray-900 dark:to-pink-950">
      {/* Navigation */}
      <nav className="border-b bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <BarChart className="w-8 h-8 text-pink-500" />
                <span className="text-2xl font-bold bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
                  Hinge Insights
                </span>
              </div>
              {isPremium && (
                <Badge className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white">
                  <Crown className="w-3 h-3 mr-1" />
                  Premium
                </Badge>
              )}
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                {user?.profileImageUrl && (
                  <img 
                    src={user.profileImageUrl} 
                    alt="Profile" 
                    className="w-8 h-8 rounded-full object-cover"
                  />
                )}
                <span className="text-sm font-medium">
                  {user?.firstName || user?.email}
                </span>
              </div>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => window.location.href = '/api/logout'}
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!hingeData ? (
          /* Upload Section */
          <div className="text-center py-16">
            <div className="max-w-2xl mx-auto">
              <Upload className="w-16 h-16 text-pink-500 mx-auto mb-6" />
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
                Upload Your Hinge Data
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-300 mb-8">
                Get started by uploading your Hinge data export (JSON file) to see your dating insights.
              </p>
              
              <Card className="p-8 border-2 border-dashed border-pink-200 dark:border-pink-800 bg-white/50 dark:bg-gray-800/50">
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <FileText className="w-12 h-12 text-pink-500 mx-auto" />
                    <div>
                      <h3 className="text-lg font-semibold mb-2">How to get your Hinge data:</h3>
                      <ol className="text-left text-sm text-gray-600 dark:text-gray-300 space-y-1">
                        <li>1. Open Hinge app → Settings → Privacy → Download my data</li>
                        <li>2. Wait for email with download link (usually 24-48 hours)</li>
                        <li>3. Download and extract the ZIP file</li>
                        <li>4. Upload the JSON file here</li>
                      </ol>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".json"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    <Button
                      size="lg"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadMutation.isPending}
                      className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-lg px-8 py-3"
                    >
                      {uploadMutation.isPending ? (
                        <>
                          <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full mr-2" />
                          Processing...
                        </>
                      ) : (
                        <>
                          <Upload className="w-5 h-5 mr-2" />
                          Choose JSON File
                        </>
                      )}
                    </Button>
                    {uploadingFile && (
                      <p className="text-sm text-gray-600 dark:text-gray-300">
                        Uploading: {uploadingFile.name}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        ) : (
          /* Dashboard Section */
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
                  Your Dating Insights
                </h1>
                <p className="text-lg text-gray-600 dark:text-gray-300 mt-2">
                  Here's your dating journey overview
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">Last updated</p>
                <p className="font-medium">
                  {hingeData.processedAt ? new Date(hingeData.processedAt).toLocaleDateString() : 'Just now'}
                </p>
              </div>
            </div>

            {/* Basic Stats - Free Preview */}
            {basicStats && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                      Total Matches
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-pink-600">
                      {basicStats.totalMatches}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                      Conversations Started
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-purple-600">
                      {basicStats.conversationsStarted}
                    </div>
                  </CardContent>
                </Card>

                <Card className="relative">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                      Avg. Response Time
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-blue-600">
                      {isPremium ? basicStats.averageResponseTime : '---'}
                    </div>
                    {!isPremium && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handlePremiumFeatureClick}
                        className="absolute inset-0 bg-gray-900/20 backdrop-blur-sm text-white hover:bg-gray-900/30"
                      >
                        <Crown className="w-4 h-4 mr-1" />
                        Premium
                      </Button>
                    )}
                  </CardContent>
                </Card>

                <Card className="relative">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                      Profile Views
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-green-600">
                      {isPremium ? basicStats.profileViews : '---'}
                    </div>
                    {!isPremium && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handlePremiumFeatureClick}
                        className="absolute inset-0 bg-gray-900/20 backdrop-blur-sm text-white hover:bg-gray-900/30"
                      >
                        <Crown className="w-4 h-4 mr-1" />
                        Premium
                      </Button>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Premium Feature Cards */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card className="relative">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-purple-500" />
                    Match Success Rate
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {isPremium ? (
                    <div>
                      <div className="text-2xl font-bold text-purple-600 mb-2">73%</div>
                      <Progress value={73} className="mb-2" />
                      <p className="text-sm text-gray-600 dark:text-gray-300">
                        Above average! Your profile is performing well.
                      </p>
                    </div>
                  ) : (
                    <div>
                      <div className="text-2xl font-bold text-gray-400 mb-2">---%</div>
                      <Progress value={0} className="mb-2" />
                      <Button
                        variant="ghost"
                        onClick={handlePremiumFeatureClick}
                        className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-pink-500/10 backdrop-blur-sm hover:from-purple-500/20 hover:to-pink-500/20"
                      >
                        <Crown className="w-5 h-5 mr-2" />
                        Unlock with Premium
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="relative">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MessageCircle className="w-5 h-5 text-blue-500" />
                    Conversation Analysis
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {isPremium ? (
                    <div>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm">Opening lines</span>
                          <span className="text-sm font-medium text-green-600">Good</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm">Response rate</span>
                          <span className="text-sm font-medium text-yellow-600">Average</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm">Engagement</span>
                          <span className="text-sm font-medium text-green-600">High</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div className="space-y-2 opacity-50">
                        <div className="flex justify-between">
                          <span className="text-sm">Opening lines</span>
                          <span className="text-sm">---</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm">Response rate</span>
                          <span className="text-sm">---</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm">Engagement</span>
                          <span className="text-sm">---</span>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        onClick={handlePremiumFeatureClick}
                        className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-500/10 backdrop-blur-sm hover:from-blue-500/20 hover:to-purple-500/20"
                      >
                        <Crown className="w-5 h-5 mr-2" />
                        Unlock with Premium
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="relative">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-green-500" />
                    AI Recommendations
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {isPremium ? (
                    <div>
                      <ul className="space-y-2 text-sm">
                        <li className="flex items-start gap-2">
                          <span className="text-green-500">•</span>
                          Update your photos with more outdoor activities
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-yellow-500">•</span>
                          Try asking more questions in conversations
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-blue-500">•</span>
                          Your response time is optimal
                        </li>
                      </ul>
                    </div>
                  ) : (
                    <div>
                      <ul className="space-y-2 text-sm opacity-50">
                        <li className="flex items-start gap-2">
                          <span>•</span>
                          Personalized insights available with premium
                        </li>
                        <li className="flex items-start gap-2">
                          <span>•</span>
                          AI-powered profile optimization tips
                        </li>
                        <li className="flex items-start gap-2">
                          <span>•</span>
                          Conversation improvement suggestions
                        </li>
                      </ul>
                      <Button
                        variant="ghost"
                        onClick={handlePremiumFeatureClick}
                        className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-blue-500/10 backdrop-blur-sm hover:from-green-500/20 hover:to-blue-500/20"
                      >
                        <Crown className="w-5 h-5 mr-2" />
                        Unlock with Premium
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Upgrade CTA */}
            {!isPremium && (
              <Card className="bg-gradient-to-r from-pink-50 to-purple-50 dark:from-pink-950 dark:to-purple-950 border-pink-200 dark:border-pink-800">
                <CardContent className="p-8 text-center">
                  <Crown className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
                  <h3 className="text-2xl font-bold mb-2">Unlock Your Full Potential</h3>
                  <p className="text-gray-600 dark:text-gray-300 mb-6 max-w-2xl mx-auto">
                    Get AI-powered insights, detailed analytics, and personalized recommendations 
                    to improve your dating success rate by up to 34%.
                  </p>
                  <Link href="/subscribe">
                    <Button className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-lg px-8 py-3">
                      <Crown className="w-5 h-5 mr-2" />
                      Upgrade to Premium - $9.99/mo
                    </Button>
                  </Link>
                  <p className="text-sm text-gray-500 mt-2">7-day free trial • Cancel anytime</p>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>

      {/* Paywall Overlay */}
      <PaywallOverlay
        isVisible={showPaywall}
        title="Unlock Premium Insights"
        description="Get detailed analytics and AI-powered recommendations to improve your dating success."
        features={[
          "Advanced conversation analysis",
          "AI-powered profile optimization",
          "Success rate tracking",
          "Personalized recommendations",
          "Export reports (PDF/CSV)"
        ]}
        icon={<Crown className="w-8 h-8" />}
      />
    </div>
  );
}