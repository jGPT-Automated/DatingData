import { LocalDataStorage } from './localDataStorage';
import { generateDemoData } from './demoData';

const GUEST_SESSION_KEY = 'hinge_guest_session';

export interface GuestUser {
  id: 'guest';
  firstName: string;
  isGuest: true;
}

export const GuestAuth = {
  signIn(): GuestUser {
    const session: GuestUser = { id: 'guest', firstName: 'Demo', isGuest: true };
    localStorage.setItem(GUEST_SESSION_KEY, JSON.stringify(session));

    // Only seed demo data if no real data already exists
    if (!LocalDataStorage.hasHingeData()) {
      const demo = generateDemoData();
      const json = JSON.stringify(demo);
      LocalDataStorage.saveHingeData(demo, 'demo_data.json', json.length);
    }

    return session;
  },

  signOut(): void {
    localStorage.removeItem(GUEST_SESSION_KEY);
    // Don't clear hinge data — they may have uploaded real data
  },

  getSession(): GuestUser | null {
    try {
      const raw = localStorage.getItem(GUEST_SESSION_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as GuestUser;
    } catch {
      return null;
    }
  },

  isGuest(): boolean {
    return !!this.getSession();
  },
};
