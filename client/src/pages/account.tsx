import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { LocalDataStorage } from "@/lib/localDataStorage";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { User, Upload, Trash2, LogOut, Crown, RefreshCw } from "lucide-react";

export default function Account() {
  const { user } = useAuth();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingFile, setUploadingFile] = useState<File | null>(null);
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
      
      // Store data locally
      const localData = LocalDataStorage.saveHingeData(jsonData, file.name, file.size);
      setLocalHingeData(localData);
      
      toast({
        title: "Data processed locally!",
        description: `Your Hinge data (${(file.size / 1024).toFixed(1)}KB) has been processed in your browser. Privacy preserved!`,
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

  const handleDeleteData = () => {
    LocalDataStorage.clearHingeData();
    setLocalHingeData(null);
    toast({
      title: "Data deleted from browser",
      description: "Your local Hinge data has been permanently removed from your browser storage.",
    });
  };

  const isPremium = false; // Remove premium requirement for local-only version

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-indigo-50 dark:from-gray-900 dark:via-purple-900 dark:to-indigo-900 pb-20">
      <div className="max-w-sm mx-auto px-4 py-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Account
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Manage your profile and data
          </p>
        </div>

        <div className="space-y-6">
          {/* Profile Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <User className="w-5 h-5" />
                <span>Profile</span>
                {isPremium && (
                  <Badge className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white">
                    <Crown className="w-3 h-3 mr-1" />
                    Premium
                  </Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-3">
                {user?.profileImageUrl && (
                  <img 
                    src={user.profileImageUrl} 
                    alt="Profile" 
                    className="w-12 h-12 rounded-full object-cover"
                  />
                )}
                <div>
                  <h3 className="font-medium text-gray-900 dark:text-white">
                    {user?.firstName && user?.lastName 
                      ? `${user.firstName} ${user.lastName}`
                      : user?.email
                    }
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {user?.email}
                  </p>
                </div>
              </div>

              {localHingeData && (
                <div className="pt-2 border-t">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Data processed locally: {localHingeData.uploadedAt ? new Date(localHingeData.uploadedAt).toLocaleDateString() : 'Recently'}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    File: {localHingeData.fileName} ({(localHingeData.fileSize / 1024).toFixed(1)}KB)
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Data Management Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Upload className="w-5 h-5" />
                <span>Data Management</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white mb-2">
                  Hinge Data
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                  Upload, replace, or delete your Hinge data export
                </p>
                <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-3 mb-3">
                  <p className="text-sm text-green-800 dark:text-green-200">
                    🔒 <strong>Privacy-First:</strong> All data processing happens in your browser. Nothing is sent to our servers.
                  </p>
                </div>

                <div className="space-y-3">
                  {/* Upload/Replace Data */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  
                  <Button
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isProcessing}
                    className="w-full"
                  >
                    {isProcessing ? (
                      <>
                        <div className="animate-spin w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full mr-2" />
                        {localHingeData ? 'Replacing...' : 'Processing...'}
                      </>
                    ) : (
                      <>
                        {localHingeData ? (
                          <>
                            <RefreshCw className="w-4 h-4 mr-2" />
                            Replace Data
                          </>
                        ) : (
                          <>
                            <Upload className="w-4 h-4 mr-2" />
                            Upload Data
                          </>
                        )}
                      </>
                    )}
                  </Button>

                  {uploadingFile && (
                    <p className="text-xs text-gray-500 text-center">
                      Processing: {uploadingFile.name}
                    </p>
                  )}

                  {/* Delete Data */}
                  {localHingeData && (
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="destructive" className="w-full">
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete Data
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete your data?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will permanently delete your Hinge data from your browser's local storage. 
                            All analytics and insights will be lost. This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction 
                            onClick={handleDeleteData}
                            className="bg-red-600 hover:bg-red-700"
                          >
                            Delete Data
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t">
                <h4 className="font-medium text-sm mb-2">How to get your data:</h4>
                <ol className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
                  <li>1. Go to Hinge Settings → Account → Download My Data</li>
                  <li>2. Wait for the email with your data export</li>
                  <li>3. Extract the ZIP file and find matches.json</li>
                  <li>4. Upload that file here</li>
                </ol>
              </div>
            </CardContent>
          </Card>

          {/* Subscription Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Crown className="w-5 h-5" />
                <span>Subscription</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isPremium ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-gray-900 dark:text-white">Premium Active</span>
                    <Badge className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white">
                      Premium
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    You have access to all premium features including unlimited conversation analysis and AI insights.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-gray-900 dark:text-white">Free Plan</span>
                    <Badge variant="secondary">Free</Badge>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Upgrade to Premium for unlimited conversation analysis, AI insights, and advanced features.
                  </p>
                  <Button className="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700">
                    <Crown className="w-4 h-4 mr-2" />
                    Upgrade to Premium
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Sign Out Section */}
          <Card>
            <CardContent className="pt-6">
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => window.location.href = '/api/logout'}
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}