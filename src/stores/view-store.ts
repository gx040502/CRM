import { updateUserPreferences } from "@/app/actions/settings";
import { ViewTypeEnum } from "@/types/enums/view-type";
import { create } from "zustand";

interface ViewStore {
  views: Record<string, ViewTypeEnum>;
  setView: (page: string, view: ViewTypeEnum) => void;
}

export const useViewStore = create<ViewStore>((set, get) => ({
  views: {},

  setView: (page, view) => {
    const updated = { ...get().views, [page]: view };
    set({ views: updated });

    updateUserPreferences({ layouts: updated });
  },
}));
