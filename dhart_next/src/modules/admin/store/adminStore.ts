import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AdminStore {
  selectedStoreId: number | null;
  dateRange: {
    from: string;
    to: string;
  };
  sidebarCollapsed: boolean;

  setSelectedStoreId: (id: number | null) => void;
  setDateRange: (from: string, to: string) => void;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
}

export const useAdminStore = create<AdminStore>()(
  persist(
    (set) => ({
      selectedStoreId: null,
      dateRange: {
        from: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
          .toISOString()
          .split('T')[0],
        to: new Date().toISOString().split('T')[0],
      },
      sidebarCollapsed: false,

      setSelectedStoreId: (id) => set({ selectedStoreId: id }),
      setDateRange: (from, to) => set({ dateRange: { from, to } }),
      toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
    }),
    {
      name: 'dhart-admin-storage',
      partialize: (state) => ({
        selectedStoreId: state.selectedStoreId,
        dateRange: state.dateRange,
        sidebarCollapsed: state.sidebarCollapsed,
      }),
    },
  ),
);
