"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ContactStatus } from "@/types/enums/contact-status";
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

const CONTACT_STATUSES = Object.keys(ContactStatus) as Array<keyof typeof ContactStatus>;

interface Deal {
  id: string;
  name: string;
  value: number;
  status: keyof typeof ContactStatus;
  closeDate?: string;
}

export default function Pipeline() {
  const [deals, setDeals] = useState<Deal[]>([
    { id: "1", name: "Acme Corp Deal", value: 50000, status: "NEW", closeDate: "2025-11-15" },
    { id: "2", name: "Tech Solutions", value: 75000, status: "CONTACTED", closeDate: "2025-11-20" },
    {
      id: "3",
      name: "Global Industries",
      value: 120000,
      status: "INTERESTED",
      closeDate: "2025-12-01",
    },
    { id: "4", name: "StartUp Inc", value: 35000, status: "QUALIFIED", closeDate: "2025-11-25" },
    {
      id: "5",
      name: "Enterprise Co",
      value: 200000,
      status: "NEGOTIATION",
      closeDate: "2025-12-10",
    },
  ]);

  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    setDeals((prev) =>
      prev.map((d) =>
        d.id === active.id ? { ...d, status: over.id as keyof typeof ContactStatus } : d,
      ),
    );
    setActiveId(null);
  };

  const activeDeal = deals.find((d) => d.id === activeId);

  return (
    <div className="flex items-start gap-4 p-4">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={(e) => setActiveId(e.active.id as string)}
        onDragEnd={onDragEnd}
      >
        {CONTACT_STATUSES.map((status) => (
          <Column
            key={status}
            id={status}
            title={ContactStatus[status]}
            deals={deals.filter((d) => d.status === status)}
          />
        ))}

        <DragOverlay>{activeDeal ? <DealCard deal={activeDeal} /> : null}</DragOverlay>
      </DndContext>
    </div>
  );
}

function Column({
  id,
  title,
  deals,
}: Readonly<{
  id: keyof typeof ContactStatus;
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

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        opacity: isDragging ? 0.5 : 1,
      }
    : undefined;

  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes}>
      <DealCard deal={deal} />
    </div>
  );
}

function DealCard({ deal }: Readonly<{ deal: Deal }>) {
  return (
    <Card className="cursor-grab border shadow-none active:cursor-grabbing">
      <CardContent className="space-y-1 p-3">
        <h4 className="text-sm font-semibold">{deal.name}</h4>
        <div className="text-muted-foreground flex justify-between text-xs">
          <span className="font-medium text-green-600">${deal.value.toLocaleString()}</span>
          {deal.closeDate && <span>{new Date(deal.closeDate).toLocaleDateString()}</span>}
        </div>
      </CardContent>
    </Card>
  );
}
