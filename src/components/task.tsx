"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { dealsData } from "@/data/dealsData";
import { TaskStatus } from "@/types/enums/task-status";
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
import { CirclePlus } from "lucide-react";
import { useState } from "react";

const TASK_STATUSES = Object.keys(TaskStatus) as Array<keyof typeof TaskStatus>;

interface Deal {
  id: number;
  name: string;
  expectedValue: number;
  actualValue: number | null;
  stage: TaskStatus;
  closeDate?: string | Date;
  users?: any;
}

export default function Task() {
  const [deals, setDeals] = useState<Deal[]>(dealsData);
  const [activeId, setActiveId] = useState<number | null>(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    setDeals((prev) =>
      prev.map((deal) =>
        deal.id === active.id
          ? { ...deal, stage: TaskStatus[over.id as keyof typeof TaskStatus] }
          : deal,
      ),
    );
    setActiveId(null);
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
        {TASK_STATUSES.map((stage) => (
          <Column
            key={stage}
            id={stage}
            title={TaskStatus[stage]}
            deals={deals.filter((d) => d.stage === TaskStatus[stage])}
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
  id: keyof typeof TaskStatus;
  title: string;
  deals: Deal[];
}>) {
  const { setNodeRef } = useDroppable({ id });

  return (
    <Card ref={setNodeRef} className="min-w-[260px] shadow-none">
      <CardHeader className="flex items-center justify-between px-3">
        <CardTitle className="flex items-center gap-2 text-sm font-bold">
          {title}
          <Badge variant="outline">{deals.length}</Badge>
        </CardTitle>
        <Button size="icon" variant="ghost">
          <CirclePlus />
        </Button>
      </CardHeader>
      <CardContent className="space-y-2 px-3 pb-4">
        {deals.map((deal) => (
          <DraggableDeal key={deal.id} deal={deal} />
        ))}
      </CardContent>
    </Card>
  );
}

function DraggableDeal({ deal }: Readonly<{ deal: Deal }>) {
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

function DealCard({ deal }: Readonly<{ deal: Deal }>) {
  const displayValue = deal.actualValue || deal.expectedValue;

  return (
    <Card className="cursor-grab border shadow-none active:cursor-grabbing">
      <CardContent className="space-y-1 p-3">
        <h4 className="text-sm font-semibold">{deal.name}</h4>
        <div className="text-muted-foreground flex justify-between text-xs">
          <span className="font-medium text-green-600">${displayValue.toLocaleString()}</span>
          {deal.closeDate && <span>{new Date(deal.closeDate).toLocaleDateString()}</span>}
        </div>
      </CardContent>
    </Card>
  );
}
