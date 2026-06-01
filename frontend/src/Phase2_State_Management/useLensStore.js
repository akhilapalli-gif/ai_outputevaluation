import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useLensStore = create(
  persist(
    (set) => ({
      // Global user preference
      lensEnabled: true,
      toggleLens: () => set((state) => ({ lensEnabled: !state.lensEnabled })),

      // Ephemeral state per response
      stakesLevel: 'medium',
      setStakesLevel: (level) => set({ stakesLevel: level }),

      lensStatus: 'idle', // 'idle' | 'analyzing' | 'complete' | 'failed'
      setLensStatus: (status) => set({ lensStatus: status }),

      lensMarkers: {
        verify_worthy: [],
        assumptions: [],
        missing_info: []
      },
      setLensMarkers: (markers) => set({ lensMarkers: markers }),

      resetLensState: () => set({
        stakesLevel: 'medium',
        lensStatus: 'idle',
        lensMarkers: { verify_worthy: [], assumptions: [], missing_info: [] }
      })
    }),
    {
      name: 'confidence-lens-storage', // unique name for localStorage key
      partialize: (state) => ({ lensEnabled: state.lensEnabled }), // Only persist the toggle preference
    }
  )
);
