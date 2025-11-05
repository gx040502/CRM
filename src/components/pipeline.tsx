"use client";
import type { DealListWithContact } from "@/app/actions/deals";
import { updateDealStage } from "@/app/actions/deals";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  closestCorners,
  DndContext,
  DragEndEvent,
  DragOverlay,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { ContactStatus } from "@prisma/client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Deal } from "@/lib/types/prisma";

const DEAL_STAGES = Object.values(ContactStatus);
type DealWithContact = DealListWithContact[number]; // ✅ one deal from the array


export default function CompanyList({ dealList }: Readonly<{ dealList: DealListWithContact }>) {
  const [deals, setDeals] = useState(dealList);
  const [activeId, setActiveId] = useState<number | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));
  
  const onDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;
    const dealId = active.id as number;
    const newStage = over.id as ContactStatus;

    setDeals((prev) =>
      prev.map((deal) => (deal.id === dealId ? { ...deal, stage: newStage } : deal)),
    );
    setActiveId(null);
    try {
      await updateDealStage(dealId, newStage);
    } catch (err) {
      console.error("Error saving stage:", err);
    }
  };

  const activeDeal = deals.find((d) => d.id === activeId);
  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={(e) => setActiveId(e.active.id as number)}
      onDragEnd={onDragEnd}
    >
      <div className="flex items-start gap-4 p-4">
        {DEAL_STAGES.map((stage) => (
          <Column
            key={stage}
            id={stage}
            title={stage.replace(/_/g, " ")}
            deals={deals.filter((d) => d.stage === stage)}
          />
        ))}
      </div>

      <DragOverlay>{activeDeal && <DealCard deal={activeDeal} />}</DragOverlay>
    </DndContext>
  );
}

function Column({
  id,
  title,
  deals,
}: Readonly<{
  id: ContactStatus;
  title: string;
  deals: DealWithContact[];
}>) {
  const { setNodeRef } = useDroppable({ id });

  return (
    <Card ref={setNodeRef} className="min-w-[260px] shadow-none">
      <CardHeader className="flex items-center justify-between px-3">
        <CardTitle className="flex items-center gap-2 text-sm font-bold">
          {title}
          <Badge variant="outline">{deals.length}</Badge>
        </CardTitle>
        <Button size="icon" variant="ghost"></Button>
      </CardHeader>

      <CardContent className="space-y-2 px-3">
        {deals.map((deal) => (
          <DraggableDeal key={deal.id} deal={deal} />
        ))}
      </CardContent>
    </Card>
  );
}

function DraggableDeal({ deal }: Readonly<{ deal: DealWithContact }>) {
  const { setNodeRef, listeners, attributes, transform, isDragging } = useDraggable({
    id: deal.id,
  });
  return (
    <div
      ref={setNodeRef}
      style={{
        transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
        opacity: isDragging ? 0.5 : 1,
      }}
      {...listeners}
      {...attributes}
    >
      <DealCard deal={deal} />
    </div>
  );
}

function DealCard({ deal }: Readonly<{ deal: DealWithContact }>) {
  const router = useRouter();

  return (
    <Link href={`/deals/${deal.id}`}>
      <Card className="cursor-grab border shadow-none active:cursor-grabbing">
        <CardContent className="space-y-1 p-3">
          <h4 className="text-sm font-semibold">{deal.name}</h4>
          <div className="text-muted-foreground space-y-0.5 text-xs">
            <div className="font-medium">Contact: {deal.contact?.name ?? "N/A"}</div>
            <div>Expected: ${deal.expectedValue ?? 0}</div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
