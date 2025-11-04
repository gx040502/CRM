import { ViewType } from "@/types/enums/view-type";
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface ViewStore {
  view: ViewType;
  setView: (view: ViewType) => void;
}

export const useViewStore = create<ViewStore>()(
  persist(
    (set) => ({
      view: ViewType.CARD,
      setView: (view) => set({ view }),
    }),
    { name: "view-preference" },
  ),
);
