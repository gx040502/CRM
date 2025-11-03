"use client";

import { Button } from "@/components/ui/button";
import { LayoutGrid, List } from "lucide-react";

interface ViewToggleProps {
  view: "card" | "table";
  setView: (view: "card" | "table") => void;
}

export function ViewToggle({ view, setView }: Readonly<ViewToggleProps>) {
  return (
    <div className="mb-4 flex items-center justify-end">
      <Button
        variant={view === "card" ? "default" : "outline"}
        size="sm"
        className="flex items-center gap-1"
        onClick={() => setView("card")}
      >
        <LayoutGrid className="h-4 w-4" />
        Cards
      </Button>
      <Button
        variant={view === "table" ? "default" : "outline"}
        size="sm"
        className="ml-2 flex items-center gap-1"
        onClick={() => setView("table")}
      >
        <List className="h-4 w-4" />
        Table
      </Button>
    </div>
  );
}
