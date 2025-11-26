import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { HingeDataProcessor } from "@/lib/hingeDataProcessor";
import { LocalDataStorage } from "@/lib/localDataStorage";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Upload, FileText } from "lucide-react";
import { useLocation } from "wouter";

export default function Overview() {
  const { user } = useAuth();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingFile, setUploadingFile] = useState<File | null>(null);
  const [, setLocation] = useLocation();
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

  if (!localHingeData) {
    return (
      <div className="h-full bg-slate-950 overflow-hidden flex flex-col">
        <div className="flex-1 overflow-y-auto max-w-sm mx-auto w-full px-4 py-6">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-semibold text-white mb-2">
              Hinge Dating Analytics
            </h2>
            <p className="text-sm text-slate-400">
              Upload your Hinge data to get started
            </p>
          </div>

          <Card className="border border-slate-800 bg-slate-900">
            <CardContent className="p-6">
              <div className="text-center">
                <div className="flex items-center justify-center space-x-2 mb-4">
                  <Upload className="w-5 h-5 text-slate-400" />
                  <h3 className="text-lg font-medium text-white">Upload Your Hinge Data</h3>
                </div>
                <p className="text-sm text-slate-400 mb-6">
                  Upload your matches.json file from your Hinge data export to analyze your dating journey
                </p>
              </div>

              <div className="border-2 border-dashed border-slate-700 rounded-lg p-8 text-center mb-4">
                <FileText className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                <h4 className="font-medium text-white mb-2">Choose your matches.json file</h4>
                <p className="text-sm text-slate-400 mb-4">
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
                  className="w-full bg-rose-400 hover:bg-rose-500 text-slate-900 font-medium"
                >
                  {isProcessing ? (
                    <>
                      <div className="animate-spin w-4 h-4 border-2 border-slate-900 border-t-transparent rounded-full mr-2" />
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
                  <p className="text-xs text-slate-500 mt-2">
                    Processing locally: {uploadingFile.name}
                  </p>
                )}
              </div>

              <div className="text-xs text-slate-400 space-y-1">
                <p className="font-medium text-white mb-2">How to get your data:</p>
                <p>1. Go to Hinge Settings → Account → Download My Data</p>
                <p>2. Wait for the email with your data export</p>
                <p>3. Extract the ZIP file and find matches.json</p>
                <p>4. Upload that file here</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full bg-slate-950 overflow-hidden flex flex-col">
      <div className="flex-1 overflow-y-auto max-w-sm mx-auto w-full px-4 py-6">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-semibold text-white mb-2">
            Your Analytics
          </h2>
          <p className="text-sm text-slate-400">
            {processedStats?.totalMatches} matches • {processedStats?.totalConversations} conversations
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <Card className="border border-slate-800 bg-slate-900">
            <CardContent className="p-4">
              <p className="text-slate-400 text-xs mb-1">Success Rate</p>
              <p className="text-2xl font-bold text-white">{processedStats?.successRate.toFixed(0)}%</p>
            </CardContent>
          </Card>

          <Card className="border border-slate-800 bg-slate-900">
            <CardContent className="p-4">
              <p className="text-slate-400 text-xs mb-1">Avg Messages</p>
              <p className="text-2xl font-bold text-white">{processedStats?.avgMessages.toFixed(1)}</p>
            </CardContent>
          </Card>

          <Card className="border border-slate-800 bg-slate-900">
            <CardContent className="p-4">
              <p className="text-slate-400 text-xs mb-1">You Liked First</p>
              <p className="text-2xl font-bold text-white">{processedStats?.youLikedFirst}</p>
            </CardContent>
          </Card>

          <Card className="border border-slate-800 bg-slate-900">
            <CardContent className="p-4">
              <p className="text-slate-400 text-xs mb-1">They Liked First</p>
              <p className="text-2xl font-bold text-white">{processedStats?.theyLikedFirst}</p>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-3">
          <Button 
            onClick={() => setLocation('/insights')}
            className="w-full bg-rose-400 hover:bg-rose-500 text-slate-900 font-medium"
          >
            Get AI Insights
          </Button>
          <Button 
            onClick={() => fileInputRef.current?.click()}
            variant="outline"
            className="border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800"
          >
            Update Data
          </Button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleFileUpload}
          className="hidden"
        />
      </div>
    </div>
  );
}
