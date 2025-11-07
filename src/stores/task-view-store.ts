import { create } from "zustand";
import { ViewType } from "@/types/enums/view-type";
import { persist } from "zustand/middleware";

type TaskViewStore = {
  view: ViewType;
  setView: (view: ViewType) => void;
};

export const useTaskViewStore = create<TaskViewStore>()(
  persist(
    (set) => ({
      view: ViewType.KANBAN, 
      setView: (view) => set({ view }),
    }),
    { name: "view-preference" },
  ),
);