"use client";

import type { DealListWithContact } from "@/app/actions/deals";
import { updateDealStage } from "@/app/actions/deals";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { DealStatus } from "@/lib/types/prisma";
import { useViewStore } from "@/stores/view-store";
import { DealStatus as DealStatusEnum } from "@/types/enums/deal-status";
import { ViewType } from "@/types/enums/view-type";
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
import { ChevronRight, Ellipsis, LayoutGrid, List, PlusIcon, SearchIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

const DEAL_STAGES = Object.keys(DealStatus) as DealStatus[];
type DealWithContact = DealListWithContact[number];

export default function DealList({ dealList }: Readonly<{ dealList: DealListWithContact }>) {
  const [deals, setDeals] = useState(dealList);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const { layout, hasHydrated, setLayout } = useViewStore();

  const handleDragEnd = async (event: DragEndEvent) => {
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

  const filteredDeals = deals.filter((deal) =>
    deal.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="flex h-full flex-col overflow-x-auto p-4 pt-0">
      <div className="grid grid-cols-5 gap-2 pb-4">
        <InputGroup className="col-span-2">
          <InputGroupInput
            placeholder="Search deals..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
        </InputGroup>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon">
              <Ellipsis />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <ToggleGroup
              type="single"
              variant="outline"
              className="pt-2 pb-4"
              value={layout === ViewType.KANBAN ? "kanban" : "list"}
              onValueChange={(value) => {
                if (value === "kanban") setLayout(ViewType.KANBAN);
                if (value === "list") setLayout(ViewType.LIST);
              }}
            >
              <ToggleGroupItem value="kanban" aria-label="Toggle kanban">
                <LayoutGrid />
                Kanban
              </ToggleGroupItem>
              <ToggleGroupItem value="list" aria-label="Toggle list">
                <List />
                List
              </ToggleGroupItem>
            </ToggleGroup>
            <DropdownMenuItem>Export</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <div className="col-start-5 ml-auto text-sm">
          <Button asChild variant="outline" size="sm">
            <Link href={`/deals/new`}>
              <PlusIcon />
              Add Deal
            </Link>
          </Button>
        </div>
      </div>
      {!hasHydrated ? null : layout === ViewType.KANBAN ? (
        <KanbanView
          deals={filteredDeals}
          activeId={activeId}
          setActiveId={setActiveId}
          onDragEnd={handleDragEnd}
        />
      ) : (
        <ListView deals={filteredDeals} onDragEnd={handleDragEnd} />
      )}
    </div>
  );
}

interface KanbanViewProps {
  deals: DealWithContact[];
  activeId: number | null;
  setActiveId: (id: number | null) => void;
  onDragEnd: (event: DragEndEvent) => void;
}

function KanbanView({ deals, activeId, setActiveId, onDragEnd }: Readonly<KanbanViewProps>) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));
  const activeDeal = deals.find((d) => d.id === activeId);

  return (
    <div className="flex flex-nowrap items-start gap-6">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={(e) => setActiveId(e.active.id as number)}
        onDragEnd={onDragEnd}
      >
        {DEAL_STAGES.map((stage) => (
          <KanbanColumn
            key={stage}
            stage={stage}
            title={DealStatusEnum[stage]}
            deals={deals.filter((d) => d.stage === stage)}
          />
        ))}
        <DragOverlay>{activeDeal && <DealCard deal={activeDeal} />}</DragOverlay>
      </DndContext>
    </div>
  );
}

interface KanbanColumnProps {
  stage: DealStatus;
  title: string;
  deals: DealWithContact[];
}

function KanbanColumn({ stage, title, deals }: Readonly<KanbanColumnProps>) {
  const { setNodeRef } = useDroppable({ id: stage });

  const totalExpectedValue = deals.reduce((sum, item) => sum + item.expectedValue, 0);

  return (
    <div className="flex h-[calc(100vh-17vh)] w-[300px] flex-shrink-0 flex-col shadow-none">
      <div className="mb-2 flex items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <div className="text-semibold text-sm">{title}</div>
          <div className="text-muted-foreground text-xs">{deals.length}</div>
        </CardTitle>
        <div className="text-semibold text-sm">RM{totalExpectedValue}</div>
      </div>
      <div ref={setNodeRef} className="space-y-2 overflow-x-hidden overflow-y-auto">
        {deals.map((deal) => (
          <DraggableDeal key={deal.id} deal={deal} />
        ))}
      </div>
    </div>
  );
}

function DraggableDeal({ deal }: Readonly<{ deal: DealWithContact }>) {
  const { setNodeRef, listeners, attributes, transform, isDragging } = useDraggable({
    id: deal.id,
  });

  const style = {
    transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes}>
      <DealCard deal={deal} />
    </div>
  );
}

export function DealCard({ deal }: Readonly<{ deal: DealWithContact }>) {
  return (
    <Link href={`/deals/${deal.id}`}>
      <Card>
        <CardContent className="flex flex-col">
          <div className="flex flex-row items-start gap-2">
            <CardTitle className="min-w-0 flex-1 text-sm leading-tight break-words">
              {deal.name}
            </CardTitle>
          </div>
          <div className="text-muted-foreground mt-2 text-xs">
            <div>Contact: {deal.contact.name}</div>
            <div>Expected: ${deal.expectedValue}</div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

interface ListViewProps {
  deals: DealWithContact[];
  onDragEnd: (event: DragEndEvent) => void;
}

function ListView({ deals, onDragEnd }: Readonly<ListViewProps>) {
  return (
    <DndContext collisionDetection={closestCorners} onDragEnd={onDragEnd}>
      <div className="w-full space-y-2">
        {DEAL_STAGES.map((stage) => (
          <ListStatusSection
            key={stage}
            stage={stage}
            title={DealStatusEnum[stage]}
            deals={deals.filter((deal) => deal.stage === stage)}
          />
        ))}
      </div>
    </DndContext>
  );
}

interface ListStatusSectionProps {
  stage: DealStatus;
  title: string;
  deals: DealWithContact[];
}

function ListStatusSection({ stage, title, deals }: Readonly<ListStatusSectionProps>) {
  const { setNodeRef, isOver } = useDroppable({ id: stage });
  const [isOpen, setIsOpen] = useState(deals.length > 0);

  const totalExpectedValue = deals.reduce((sum, item) => sum + item.expectedValue, 0);

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <div ref={setNodeRef}>
        <CollapsibleTrigger asChild>
          <div
            className={`bg-muted hover:bg-muted/80 flex cursor-pointer items-center gap-2 rounded-md px-3 py-3 transition-all ${
              isOver ? "outline outline-2 outline-blue-500" : ""
            }`}
          >
            <ChevronRight
              className="text-muted-foreground h-3 w-3 transition-transform duration-200 data-[state=open]:rotate-90"
              data-state={isOpen ? "open" : "closed"}
            />
            <div className="text-xs font-semibold">{title}</div>
            <div className="text-muted-foreground text-xs">{deals.length}</div>
            {totalExpectedValue > 0 && (
              <div className="text-semibold ml-auto text-xs">RM{totalExpectedValue}</div>
            )}
          </div>
        </CollapsibleTrigger>
        <CollapsibleContent>
          {deals.map((deal) => (
            <ListDealRow key={deal.id} deal={deal} />
          ))}
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
}

function ListDealRow({ deal }: Readonly<{ deal: DealWithContact }>) {
  const { setNodeRef, listeners, attributes, transform } = useDraggable({
    id: deal.id,
  });

  const style = {
    transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
  };

  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes}>
      <Link
        href={`/deals/${deal.id}`}
        className="group hover:bg-accent mt-1 flex items-center rounded-md py-2 text-sm transition-colors"
      >
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className="ml-2 min-w-0 flex-1 font-medium">{deal.name}</div>
        </div>
        <div className="mr-4 flex items-center gap-3">
          <div className="text-muted-foreground text-xs">{deal.contact.name}</div>
          <div className="text-muted-foreground text-xs">${deal.expectedValue}</div>
        </div>
      </Link>
    </div>
  );
}
