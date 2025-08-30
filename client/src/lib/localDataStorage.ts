// Privacy-focused local data storage
// All user data stays in the browser - never sent to servers

export interface LocalHingeData {
  rawData: any;
  processedData?: any;
  uploadedAt: Date;
  fileSize: number;
  fileName: string;
}

const HINGE_DATA_KEY = 'hinge_analytics_data';
const USER_PREFS_KEY = 'hinge_analytics_preferences';

export class LocalDataStorage {
  // Store Hinge data locally
  static saveHingeData(data: any, fileName: string, fileSize: number): LocalHingeData {
    const localData: LocalHingeData = {
      rawData: data,
      uploadedAt: new Date(),
      fileSize,
      fileName
    };
    
    localStorage.setItem(HINGE_DATA_KEY, JSON.stringify(localData));
    return localData;
  }

  // Get stored Hinge data
  static getHingeData(): LocalHingeData | null {
    const stored = localStorage.getItem(HINGE_DATA_KEY);
    if (!stored) return null;
    
    try {
      const parsed = JSON.parse(stored);
      return {
        ...parsed,
        uploadedAt: new Date(parsed.uploadedAt)
      };
    } catch (error) {
      console.error('Failed to parse stored Hinge data:', error);
      return null;
    }
  }

  // Delete all local data
  static clearHingeData(): void {
    localStorage.removeItem(HINGE_DATA_KEY);
  }

  // Check if data exists
  static hasHingeData(): boolean {
    return localStorage.getItem(HINGE_DATA_KEY) !== null;
  }

  // Get data size info
  static getDataInfo(): { size: number; fileName: string; uploadedAt: Date } | null {
    const data = this.getHingeData();
    if (!data) return null;
    
    return {
      size: data.fileSize,
      fileName: data.fileName,
      uploadedAt: data.uploadedAt
    };
  }

  // Store user preferences
  static saveUserPreferences(prefs: any): void {
    localStorage.setItem(USER_PREFS_KEY, JSON.stringify(prefs));
  }

  // Get user preferences
  static getUserPreferences(): any {
    const stored = localStorage.getItem(USER_PREFS_KEY);
    return stored ? JSON.parse(stored) : {};
  }

  // Get storage usage estimate
  static getStorageUsage(): { used: number; available: number } {
    let used = 0;
    
    for (const key in localStorage) {
      if (localStorage.hasOwnProperty(key)) {
        used += localStorage[key].length + key.length;
      }
    }
    
    // Estimate available storage (browsers typically allow 5-10MB)
    const estimated = 5 * 1024 * 1024; // 5MB estimate
    
    return {
      used,
      available: Math.max(0, estimated - used)
    };
  }
}