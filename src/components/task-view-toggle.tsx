"use client";

import { Button } from "@/components/ui/button";
import { useTaskViewStore } from "@/stores/task-view-store";
import { ViewType } from "@/types/enums/view-type";
import { LayoutGrid, List } from "lucide-react";

export function TaskViewToggle() {
  const { view, setView } = useTaskViewStore();

  return (
    <div className="flex items-center gap-2 justify-end">
      <Button
        variant={view === ViewType.KANBAN ? "default" : "outline"}
        size="sm"
        onClick={() => setView(ViewType.KANBAN)}
        className="flex items-center gap-1"
      >
        <LayoutGrid className="h-4 w-4" /> Kanban
      </Button>

      <Button
        variant={view === ViewType.LIST ? "default" : "outline"}
        size="sm"
        onClick={() => setView(ViewType.LIST)}
        className="flex items-center gap-1"
      >
        <List className="h-4 w-4" /> List
      </Button>
    </div>
  );
}
