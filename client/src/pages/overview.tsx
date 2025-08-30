import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { HingeDataProcessor } from "@/lib/hingeDataProcessor";
import { LocalDataStorage } from "@/lib/localDataStorage";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Upload, FileText, Heart, MessageCircle, TrendingUp, BarChart } from "lucide-react";
import { useLocation } from "wouter";

export default function Overview() {
  const { user } = useAuth();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingFile, setUploadingFile] = useState<File | null>(null);
  const [, setLocation] = useLocation();
  const [localHingeData, setLocalHingeData] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Load local data on component mount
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

    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "Large file detected",
        description: "This file is quite large. Processing may take a moment...",
      });
    }

    setUploadingFile(file);
    setIsProcessing(true);

    try {
      const text = await file.text();
      const jsonData = JSON.parse(text);
      
      // Store data locally - never send to server
      const localData = LocalDataStorage.saveHingeData(jsonData, file.name, file.size);
      setLocalHingeData(localData);
      
      toast({
        title: "Data processed locally!",
        description: `Your Hinge data (${(file.size / 1024).toFixed(1)}KB) has been processed in your browser. No data was sent to our servers.`,
      });
      
      setUploadingFile(null);
      setIsProcessing(false);
    } catch (error) {
      toast({
        title: "Invalid JSON file",
        description: "The file you uploaded is not valid JSON. Please check your export.",
        variant: "destructive",
      });
      setUploadingFile(null);
      setIsProcessing(false);
    }
  };

  const handleUpdateData = () => {
    fileInputRef.current?.click();
  };

  // Process the local Hinge data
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
      totalInteractions: (processed.totalMatches || 0) + (processed.totalConversations || 0)
    };
  }

  const isPremium = false; // Remove premium requirement for local-only version

  if (!localHingeData) {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Hinge Dating Analytics
          </h2>
          <p className="text-gray-600 dark:text-gray-300 text-sm">
            Upload your Hinge data to get started
          </p>
          <Badge className="mt-2 text-xs bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300">
            v3.3 • Corrected Initiation & Message Bubbles
          </Badge>
        </div>

        <Card className="border-2 border-dashed border-gray-200 dark:border-gray-700">
          <CardContent className="p-6">
            <div className="text-center">
              <div className="flex items-center justify-center space-x-2 mb-4">
                <Upload className="w-5 h-5 text-gray-500" />
                <h3 className="text-lg font-medium">Upload Your Hinge Data</h3>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                Upload your matches.json file from your Hinge data export to analyze your dating journey
              </p>
            </div>

            <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h4 className="font-medium mb-2">Choose your matches.json file</h4>
              <p className="text-sm text-gray-500 mb-4">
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
                disabled={isProcessing}
                className="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700"
              >
                {isProcessing ? (
                  <>
                    <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                    Processing Locally...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Choose JSON File
                  </>
                )}
              </Button>
              {uploadingFile && (
                <p className="text-xs text-gray-500 mt-2">
                  Processing locally: {uploadingFile.name}
                </p>
              )}
            </div>

            <div className="mt-6">
              <h5 className="font-medium text-sm mb-3">How to get your data:</h5>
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
    );
  }

  return (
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
          <div className="flex items-center gap-2 mt-1">
            <Badge className="text-xs bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300">
              v3.3 • Corrected Initiation & Message Bubbles
            </Badge>
            <Badge className="text-xs bg-green-100 text-green-700 dark:bg-green-800 dark:text-green-300">
              🔒 Privacy-First • Data stays local
            </Badge>
          </div>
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
          <Card 
            className="bg-gradient-to-br from-pink-500 to-pink-600 text-white border-0 cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => setLocation('/matches')}
          >
            <CardContent className="p-4">
              <div className="flex items-center space-x-2 mb-2">
                <Heart className="w-5 h-5" />
                <span className="text-sm font-medium">Total Matches</span>
              </div>
              <div className="text-2xl font-bold mb-1">
                {processedStats.totalMatches.toLocaleString()}
              </div>
              <p className="text-xs opacity-90">Click to explore matches</p>
            </CardContent>
          </Card>

          <Card 
            className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0 cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => setLocation('/conversations')}
          >
            <CardContent className="p-4">
              <div className="flex items-center space-x-2 mb-2">
                <MessageCircle className="w-5 h-5" />
                <span className="text-sm font-medium">Conversations</span>
              </div>
              <div className="text-2xl font-bold mb-1">
                {processedStats.totalConversations}
              </div>
              <p className="text-xs opacity-90">Click for conversation analysis</p>
            </CardContent>
          </Card>

          <Card 
            className="bg-gradient-to-br from-green-500 to-green-600 text-white border-0 cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => setLocation('/insights')}
          >
            <CardContent className="p-4">
              <div className="flex items-center space-x-2 mb-2">
                <TrendingUp className="w-5 h-5" />
                <span className="text-sm font-medium">Success Rate</span>
              </div>
              <div className="text-2xl font-bold mb-1">
                {processedStats.successRate.toFixed(1)}%
              </div>
              <p className="text-xs opacity-90">Likes to matches</p>
            </CardContent>
          </Card>

          <Card 
            className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0 cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => setLocation('/insights')}
          >
            <CardContent className="p-4">
              <div className="flex items-center space-x-2 mb-2">
                <BarChart className="w-5 h-5" />
                <span className="text-sm font-medium">Avg Messages</span>
              </div>
              <div className="text-2xl font-bold mb-1">
                {processedStats.avgMessages.toFixed(1)}
              </div>
              <p className="text-xs opacity-90">Per conversation</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Who Liked First Chart */}
      {processedStats && (
        <Card>
          <CardContent className="p-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Who Liked First
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Analysis of initial like patterns
            </p>
            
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