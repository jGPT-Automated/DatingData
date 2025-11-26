import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { LocalDataStorage } from "@/lib/localDataStorage";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { User, Upload, Trash2, LogOut, RefreshCw } from "lucide-react";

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

    setUploadingFile(file);
    setIsProcessing(true);

    try {
      const text = await file.text();
      const jsonData = JSON.parse(text);
      
      const localData = LocalDataStorage.saveHingeData(jsonData, file.name, file.size);
      setLocalHingeData(localData);
      
      toast({
        title: "Data processed locally!",
        description: `Your Hinge data has been processed in your browser. Privacy preserved!`,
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
      description: "Your local Hinge data has been permanently removed.",
    });
  };

  return (
    <div className="h-full bg-slate-950 overflow-hidden flex flex-col">
      <div className="flex-1 overflow-y-auto max-w-sm mx-auto w-full px-4 py-6">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-semibold text-white mb-2">
            Account
          </h1>
          <p className="text-sm text-slate-400">
            Manage your profile and data
          </p>
        </div>

        <div className="space-y-4">
          {/* Profile Section */}
          <Card className="border border-slate-800 bg-slate-900">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center space-x-2 text-white">
                <User className="w-5 h-5" />
                <span>Profile</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center space-x-3">
                {user?.profileImageUrl && (
                  <img 
                    src={user.profileImageUrl} 
                    alt="Profile" 
                    className="w-12 h-12 rounded-full object-cover"
                  />
                )}
                <div>
                  <h3 className="font-medium text-white">
                    {user?.firstName && user?.lastName 
                      ? `${user.firstName} ${user.lastName}`
                      : user?.email
                    }
                  </h3>
                  <p className="text-sm text-slate-400">
                    {user?.email}
                  </p>
                </div>
              </div>

              {localHingeData && (
                <div className="pt-3 border-t border-slate-800">
                  <p className="text-sm text-slate-400">
                    Data uploaded: {localHingeData.uploadedAt ? new Date(localHingeData.uploadedAt).toLocaleDateString() : 'Recently'}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {localHingeData.fileName} • {(localHingeData.fileSize / 1024).toFixed(1)}KB
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Data Management Section */}
          <Card className="border border-slate-800 bg-slate-900">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center space-x-2 text-white">
                <Upload className="w-5 h-5" />
                <span>Data Management</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-3 mb-3">
                <p className="text-xs text-slate-300">
                  🔒 <strong>Privacy-First:</strong> All processing happens locally in your browser.
                </p>
              </div>

              <div className="space-y-2">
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
                      Processing...
                    </>
                  ) : (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2" />
                      {localHingeData ? 'Update Data' : 'Upload Data'}
                    </>
                  )}
                </Button>

                {localHingeData && (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete Data
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="border-slate-800 bg-slate-900 text-white">
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Local Data</AlertDialogTitle>
                        <AlertDialogDescription className="text-slate-400">
                          This will permanently remove your Hinge data from your browser. This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel className="border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800">
                          Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                          onClick={handleDeleteData}
                          className="bg-rose-400 hover:bg-rose-500 text-slate-900 font-medium"
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
