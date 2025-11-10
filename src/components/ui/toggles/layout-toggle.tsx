"use client";

import { Button } from "@/components/ui/button";
import { useViewStore } from "@/stores/view-store";
import { ViewType } from "@/types/enums/view-type";
import { LayoutGrid, List } from "lucide-react";

export function LayoutToggle() {
  const { layout, setLayout } = useViewStore();

  return (
    <div className="flex items-center justify-end gap-2 pr-4 pb-4">
      <Button
        variant={layout === ViewType.KANBAN ? "default" : "outline"}
        size="sm"
        onClick={() => setLayout(ViewType.KANBAN)}
        className="flex items-center gap-1"
      >
        <LayoutGrid className="h-4 w-4" />
        Kanban
      </Button>
      <Button
        variant={layout === ViewType.LIST ? "default" : "outline"}
        size="sm"
        onClick={() => setLayout(ViewType.LIST)}
        className="flex items-center gap-1"
      >
        <List className="h-4 w-4" />
        List
      </Button>
    </div>
  );
}
