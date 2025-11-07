"use client";

import type { DealListWithContact } from "@/app/actions/deals";
import { updateDealStage } from "@/app/actions/deals";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DealStatus } from "@/lib/types/prisma";
import { DealStatus as DealStatusEnum } from "@/types/enums/deal-status";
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
import Link from "next/link";
import { useState } from "react";

const DEAL_STAGES = Object.keys(DealStatus) as DealStatus[];
type DealWithContact = DealListWithContact[number];

export default function DealList({ dealList }: Readonly<{ dealList: DealListWithContact }>) {
  const [deals, setDeals] = useState(dealList);
  const [activeId, setActiveId] = useState<number | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  const onDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    const dealId = active.id as number;
    const newStage = over.id as DealStatus;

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
      <div className="flex h-full flex-col overflow-x-auto p-4">
        <div className="flex items-start gap-4">
          {DEAL_STAGES.map((stage) => (
            <Column
              key={stage}
              id={stage}
              title={DealStatusEnum[stage]}
              deals={deals.filter((d) => d.stage === stage)}
            />
          ))}
        </div>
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
  id: string;
  title: string;
  deals: DealWithContact[];
}>) {
  const { setNodeRef } = useDroppable({ id });

  return (
    <Card ref={setNodeRef} className="min-w-[260px] shadow-none">
      <CardHeader className="flex items-center justify-between px-3">
        <CardTitle className="flex items-center gap-2 font-bold">
          {title}
          <Badge variant="outline">{deals.length}</Badge>
        </CardTitle>
        <Button size="icon" variant="ghost"></Button>
      </CardHeader>
      <CardContent className="px-3">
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
  return (
    <Link href={`/deals/${deal.id}`}>
      <Card className="shadow-none">
        <CardHeader>
          <CardTitle>{deal.name}</CardTitle>
        </CardHeader>
        <CardContent>
          <CardDescription>Contact: {deal.contact.name}</CardDescription>
          <CardDescription>Expected: ${deal.expectedValue}</CardDescription>
        </CardContent>
      </Card>
    </Link>
  );
}
