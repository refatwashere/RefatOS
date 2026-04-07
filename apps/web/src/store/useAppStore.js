import { create } from 'zustand';
import { clearStoredSession, loadStoredSession, storeSessionTokens } from '../utils/api.js';

const storedSession = loadStoredSession();

export const useAppStore = create((set) => ({
  activeModuleId: 'dashboard',
  accessToken: storedSession.accessToken,
  refreshToken: storedSession.refreshToken,
  currentUser: null,
  setActiveModuleId: (activeModuleId) => set({ activeModuleId }),
  setSession: ({ accessToken, refreshToken, user }) => {
    if (!accessToken && !refreshToken) {
      clearStoredSession();
    } else {
      storeSessionTokens({ accessToken: accessToken || '', refreshToken: refreshToken || '' });
    }

    set({
      accessToken: accessToken || '',
      refreshToken: refreshToken || '',
      currentUser: user || null
    });
  }
}));
