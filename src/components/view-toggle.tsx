"use client";

import { Button } from "@/components/ui/button";
import { useViewStore } from "@/stores/view-store";
import { ViewType } from "@/types/enums/view-type";
import { LayoutGrid, List } from "lucide-react";

export function ViewToggle() {
  const { view, setView } = useViewStore();

  return (
    <div className="flex items-center justify-end">
      <Button
        variant={view === ViewType.CARD ? "default" : "outline"}
        size="sm"
        className="flex items-center gap-1"
        onClick={() => setView(ViewType.CARD)}
      >
        <LayoutGrid className="h-4 w-4" />
        Cards
      </Button>
      <Button
        variant={view === ViewType.TABLE ? "default" : "outline"}
        size="sm"
        className="ml-2 flex items-center gap-1"
        onClick={() => setView(ViewType.TABLE)}
      >
        <List className="h-4 w-4" />
        Table
      </Button>
    </div>
  );
}
