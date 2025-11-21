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
      <div className="space-y-8">
        <div className="text-center pt-4">
          <h2 className="text-3xl font-bold text-slate-900 mb-3">
            Hinge Dating Analytics
          </h2>
          <p className="text-slate-600 text-base leading-relaxed mb-4">
            Upload your Hinge data to get started
          </p>
          <Badge className="text-xs bg-stone-200 text-slate-700">
            v3.3 • Corrected Initiation & Message Bubbles
          </Badge>
        </div>

        <Card className="border-2 border-dashed border-rose-200 bg-white">
          <CardContent className="p-8">
            <div className="text-center mb-8">
              <div className="flex items-center justify-center space-x-3 mb-4">
                <div className="p-2 bg-rose-50 rounded-lg">
                  <Upload className="w-6 h-6 text-rose-500" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">Upload Your Hinge Data</h3>
              </div>
              <p className="text-slate-600 text-base leading-relaxed">
                Upload your matches.json file from your Hinge data export to analyze your dating journey
              </p>
            </div>

            <div className="border-2 border-dashed border-rose-200 rounded-xl p-12 text-center bg-gradient-to-br from-rose-50 to-orange-50 mb-8">
              <div className="flex items-center justify-center mb-6">
                <FileText className="w-14 h-14 text-rose-300" />
              </div>
              <h4 className="font-bold text-slate-900 mb-2 text-lg">Choose your matches.json file</h4>
              <p className="text-slate-600 text-sm mb-8">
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
                className="w-full bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-600 hover:to-orange-600 text-white font-medium py-6 text-base"
              >
                {isProcessing ? (
                  <>
                    <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-3" />
                    Processing Locally...
                  </>
                ) : (
                  <>
                    <Upload className="w-5 h-5 mr-2" />
                    Choose JSON File
                  </>
                )}
              </Button>
              {uploadingFile && (
                <p className="text-xs text-slate-500 mt-4">
                  Processing locally: {uploadingFile.name}
                </p>
              )}
            </div>

            <div className="pt-6 border-t border-slate-200">
              <h5 className="font-bold text-slate-900 text-sm mb-4">How to get your data:</h5>
              <ol className="text-sm text-slate-600 space-y-2">
                <li className="flex space-x-3">
                  <span className="text-rose-500 font-semibold flex-shrink-0">1.</span>
                  <span>Go to Hinge Settings → Account → Download My Data</span>
                </li>
                <li className="flex space-x-3">
                  <span className="text-rose-500 font-semibold flex-shrink-0">2.</span>
                  <span>Wait for the email with your data export</span>
                </li>
                <li className="flex space-x-3">
                  <span className="text-rose-500 font-semibold flex-shrink-0">3.</span>
                  <span>Extract the ZIP file and find matches.json</span>
                </li>
                <li className="flex space-x-3">
                  <span className="text-rose-500 font-semibold flex-shrink-0">4.</span>
                  <span>Upload that file here</span>
                </li>
              </ol>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-4">
      {/* Header with Update Button */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">
            Your dating journey visualized
          </h2>
          {processedStats && (
            <p className="text-base text-slate-600 mb-3">
              {processedStats.totalInteractions.toLocaleString()} total interactions
            </p>
          )}
          <div className="flex items-center gap-2">
            <Badge className="text-xs bg-stone-200 text-slate-700">
              v3.3 • Corrected Initiation & Message Bubbles
            </Badge>
            <Badge className="text-xs bg-emerald-100 text-emerald-700">
              🔒 Privacy-First • Data stays local
            </Badge>
          </div>
        </div>
        <Button
          variant="outline"
          onClick={handleUpdateData}
          className="flex items-center space-x-2 border-slate-300 text-slate-900 hover:bg-rose-50 border-slate-200 px-4 py-2"
        >
          <Upload className="w-4 h-4" />
          <span className="text-sm font-medium">Upload New</span>
        </Button>
      </div>

      {/* Main Stats Grid */}
      {processedStats && (
        <div className="grid grid-cols-2 gap-5">
          <Card 
            className="bg-gradient-to-br from-rose-50 to-white border-rose-100 cursor-pointer hover:shadow-lg transition-all hover:border-rose-200"
            onClick={() => setLocation('/matches')}
          >
            <CardContent className="p-6">
              <div className="flex items-center space-x-3 mb-3">
                <div className="p-2 bg-rose-100 rounded-lg">
                  <Heart className="w-5 h-5 text-rose-500" />
                </div>
                <span className="text-sm font-semibold text-slate-900">Total Matches</span>
              </div>
              <div className="text-3xl font-bold text-slate-900 mb-2">
                {processedStats.totalMatches.toLocaleString()}
              </div>
              <p className="text-xs text-slate-500 font-medium">Click to explore matches</p>
            </CardContent>
          </Card>

          <Card 
            className="bg-gradient-to-br from-blue-50 to-white border-blue-100 cursor-pointer hover:shadow-lg transition-all hover:border-blue-200"
            onClick={() => setLocation('/conversations')}
          >
            <CardContent className="p-6">
              <div className="flex items-center space-x-3 mb-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <MessageCircle className="w-5 h-5 text-blue-500" />
                </div>
                <span className="text-sm font-semibold text-slate-900">Conversations</span>
              </div>
              <div className="text-3xl font-bold text-slate-900 mb-2">
                {processedStats.totalConversations}
              </div>
              <p className="text-xs text-slate-500 font-medium">Click for analysis</p>
            </CardContent>
          </Card>

          <Card 
            className="bg-gradient-to-br from-emerald-50 to-white border-emerald-100 cursor-pointer hover:shadow-lg transition-all hover:border-emerald-200"
            onClick={() => setLocation('/insights')}
          >
            <CardContent className="p-6">
              <div className="flex items-center space-x-3 mb-3">
                <div className="p-2 bg-emerald-100 rounded-lg">
                  <TrendingUp className="w-5 h-5 text-emerald-500" />
                </div>
                <span className="text-sm font-semibold text-slate-900">Success Rate</span>
              </div>
              <div className="text-3xl font-bold text-slate-900 mb-2">
                {processedStats.successRate.toFixed(1)}%
              </div>
              <p className="text-xs text-slate-500 font-medium">Likes to matches</p>
            </CardContent>
          </Card>

          <Card 
            className="bg-gradient-to-br from-purple-50 to-white border-purple-100 cursor-pointer hover:shadow-lg transition-all hover:border-purple-200"
            onClick={() => setLocation('/insights')}
          >
            <CardContent className="p-6">
              <div className="flex items-center space-x-3 mb-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <BarChart className="w-5 h-5 text-purple-500" />
                </div>
                <span className="text-sm font-semibold text-slate-900">Avg Messages</span>
              </div>
              <div className="text-3xl font-bold text-slate-900 mb-2">
                {processedStats.avgMessages.toFixed(1)}
              </div>
              <p className="text-xs text-slate-500 font-medium">Per conversation</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Who Liked First Chart */}
      {processedStats && (
        <Card className="bg-white border-slate-200">
          <CardContent className="p-8">
            <h3 className="text-xl font-bold text-slate-900 mb-2">
              Who Liked First
            </h3>
            <p className="text-slate-600 text-base mb-8">
              Analysis of initial like patterns
            </p>
            
            <div className="space-y-8">
              {/* Simple pie chart representation */}
              <div className="flex items-center justify-center">
                <div className="relative w-40 h-40">
                  <div className="absolute inset-0 rounded-full" style={{
                    background: `conic-gradient(#3b82f6 0deg ${(processedStats.youLikedFirst / (processedStats.youLikedFirst + processedStats.theyLikedFirst)) * 360}deg, #ef4444 ${(processedStats.youLikedFirst / (processedStats.youLikedFirst + processedStats.theyLikedFirst)) * 360}deg 360deg)`
                  }}></div>
                  <div className="absolute inset-3 bg-stone-50 rounded-full flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-slate-900">
                        {Math.round((processedStats.youLikedFirst / (processedStats.youLikedFirst + processedStats.theyLikedFirst)) * 100)}%
                      </div>
                      <div className="text-sm text-slate-600 font-medium">You</div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-6 text-center pt-4">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600 mb-1">
                    {processedStats.youLikedFirst}
                  </div>
                  <div className="text-sm text-slate-600 font-medium">
                    You Liked → You Messaged
                  </div>
                </div>
                <div className="p-4 bg-red-50 rounded-lg">
                  <div className="text-2xl font-bold text-red-500 mb-1">
                    {processedStats.theyLikedFirst}
                  </div>
                  <div className="text-sm text-slate-600 font-medium">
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