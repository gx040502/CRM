import { ViewType } from "@/types/enums/view-type";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface ViewStore {
  view: ViewType;
  setView: (view: ViewType) => void;
  layout: ViewType;
  setLayout: (view: ViewType) => void;
  hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
}

export const useViewStore = create<ViewStore>()(
  persist(
    (set) => ({
      view: ViewType.CARD,
      setView: (view) => set({ view }),
      layout: ViewType.KANBAN,
      setLayout: (layout) => set({ layout }),
      hasHydrated: false,
      setHasHydrated: (state) => set({ hasHydrated: state }),
    }),
    {
      name: "view-preference",
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
