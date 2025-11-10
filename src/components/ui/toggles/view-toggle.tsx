"use client";

import { Button } from "@/components/ui/button";
import { useViewStore } from "@/stores/view-store";
import { ViewType } from "@/types/enums/view-type";
import { LayoutGrid, List } from "lucide-react";

export function ViewToggle() {
  const { view, setView } = useViewStore();

  return (
    <div className="flex items-center justify-end gap-2">
      <Button
        variant={view === ViewType.CARD ? "default" : "outline"}
        size="sm"
        onClick={() => setView(ViewType.CARD)}
        className="flex items-center gap-1"
      >
        <LayoutGrid className="h-4 w-4" />
        Cards
      </Button>
      <Button
        variant={view === ViewType.TABLE ? "default" : "outline"}
        size="sm"
        onClick={() => setView(ViewType.TABLE)}
        className="flex items-center gap-1"
      >
        <List className="h-4 w-4" />
        Table
      </Button>
    </div>
  );
}
