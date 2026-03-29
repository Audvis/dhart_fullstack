import { create } from 'zustand';
import { type UserWallet } from '../types/economy';
import * as economyService from '../services/economy_service';

interface EconomyStore {
  wallet: UserWallet | null;
  isLoading: boolean;
  error: string | null;

  refreshWallet: () => Promise<void>;
  clearWallet: () => void;
}

export const useEconomyStore = create<EconomyStore>()((set) => ({
  wallet: null,
  isLoading: false,
  error: null,

  refreshWallet: async () => {
    set({ isLoading: true, error: null });
    try {
      const wallet = await economyService.getWallet();
      set({ wallet, isLoading: false });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error loading wallet';
      set({ error: message, isLoading: false });
    }
  },

  clearWallet: () => {
    set({ wallet: null, error: null });
  },
}));
