import { updateUserPreferences } from "@/app/actions/settings";
import { ViewType } from "@/types/enums/view-type";
import { create } from "zustand";

interface ViewStore {
  views: Record<string, ViewType>;
  setView: (page: string, view: ViewType) => void;
}

export const useViewStore = create<ViewStore>((set, get) => ({
  views: {},

  setView: (page, view) => {
    const updated = { ...get().views, [page]: view };
    set({ views: updated });

    updateUserPreferences({ layouts: updated });
  },
}));
