"use client";

import type { DealListWithContact } from "@/app/actions/deals";
import { updateDealStage } from "@/app/actions/deals";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DealStatus } from "@/lib/types/prisma";
import { formatMYRCurrency } from "@/lib/utils";
import { useViewStore } from "@/stores/view-store";
import { DealStatusEnum } from "@/types/enums/deal-status";
import { ViewTypeEnum } from "@/types/enums/view-type";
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

export default function DealList({
  dealList,
  userLayouts,
}: Readonly<{
  dealList: DealListWithContact;
  userLayouts: Record<string, ViewTypeEnum> | undefined;
}>) {
  const [deals, setDeals] = useState(dealList);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [search, setSearch] = useState("");

  const viewStore = useViewStore();
  const currentView = viewStore.views.deals ?? userLayouts?.deals ?? ViewTypeEnum.KANBAN;

  const handleViewChange = (value: string) => {
    viewStore.setView("deals", value as ViewTypeEnum);
  };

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
      console.error("Error to update deal stage:", err);
    }
  };

  const filteredDeals = deals.filter((deal) =>
    deal.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <Tabs
      value={currentView}
      onValueChange={handleViewChange}
      className="flex flex-1 flex-col gap-4 px-4"
    >
      <div className="grid grid-cols-5 gap-2">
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
          <DropdownMenuContent align="center">
            <TabsList className="w-full">
              <TabsTrigger value={ViewTypeEnum.KANBAN} className="flex-1">
                <LayoutGrid />
              </TabsTrigger>
              <TabsTrigger value={ViewTypeEnum.LIST} className="flex-1">
                <List />
              </TabsTrigger>
            </TabsList>
            <DropdownMenuItem>Export</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <div className="col-start-5 ml-auto text-sm">
          <Button asChild variant="outline">
            <Link href={`/deals/new`}>
              <PlusIcon />
              Add Deal
            </Link>
          </Button>
        </div>
      </div>
      <TabsContent value={ViewTypeEnum.KANBAN}>
        <KanbanView
          deals={filteredDeals}
          activeId={activeId}
          setActiveId={setActiveId}
          onDragEnd={handleDragEnd}
        />
      </TabsContent>
      <TabsContent value={ViewTypeEnum.LIST}>
        <ListView
          deals={filteredDeals}
          activeId={activeId}
          setActiveId={setActiveId}
          onDragEnd={handleDragEnd}
        />
      </TabsContent>
    </Tabs>
  );
}

interface ViewProps {
  deals: DealWithContact[];
  activeId: number | null;
  setActiveId: (id: number | null) => void;
  onDragEnd: (event: DragEndEvent) => void;
}

function KanbanView({ deals, activeId, setActiveId, onDragEnd }: Readonly<ViewProps>) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));
  const activeDeal = deals.find((deal) => deal.id === activeId);

  return (
    <div className="flex h-full flex-nowrap items-start gap-6 overflow-x-auto">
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
            deals={deals.filter((deal) => deal.stage === stage)}
          />
        ))}
        <DragOverlay>
          {activeDeal && <DealCard deal={activeDeal} variant={ViewTypeEnum.CARD} />}
        </DragOverlay>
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
    <div className="flex h-full w-[300px] flex-shrink-0 flex-col shadow-none">
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CardTitle className="text-sm">{title}</CardTitle>
          <CardDescription className="text-xs">{deals.length}</CardDescription>
        </div>
        <CardTitle className="text-sm">{formatMYRCurrency(totalExpectedValue)}</CardTitle>
      </div>
      <div ref={setNodeRef} className="space-y-2">
        {deals.map((deal) => (
          <DraggableWrapper key={deal.id} dealId={deal.id}>
            <DealCard deal={deal} variant={ViewTypeEnum.CARD} />
          </DraggableWrapper>
        ))}
      </div>
    </div>
  );
}

function ListView({ deals, activeId, setActiveId, onDragEnd }: Readonly<ViewProps>) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));
  const activeDeal = deals.find((deal) => deal.id === activeId);

  return (
    <div className="w-full space-y-2">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={(e) => setActiveId(e.active.id as number)}
        onDragEnd={onDragEnd}
      >
        {DEAL_STAGES.map((stage) => (
          <ListSection
            key={stage}
            stage={stage}
            title={DealStatusEnum[stage]}
            deals={deals.filter((deal) => deal.stage === stage)}
          />
        ))}
        <DragOverlay>
          {activeDeal && <DealCard deal={activeDeal} variant={ViewTypeEnum.LIST} />}
        </DragOverlay>
      </DndContext>
    </div>
  );
}

function ListSection({
  stage,
  title,
  deals,
}: Readonly<{
  stage: DealStatus;
  title: string;
  deals: DealWithContact[];
}>) {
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
            <CardTitle className="text-xs">{title}</CardTitle>
            <CardDescription className="text-xs">{deals.length}</CardDescription>
            {totalExpectedValue > 0 && (
              <CardTitle className="ml-auto text-xs">
                {formatMYRCurrency(totalExpectedValue)}
              </CardTitle>
            )}
          </div>
        </CollapsibleTrigger>
        <CollapsibleContent>
          {deals.map((deal) => (
            <DraggableWrapper key={deal.id} dealId={deal.id}>
              <DealCard deal={deal} variant={ViewTypeEnum.LIST} />
            </DraggableWrapper>
          ))}
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
}

function DraggableWrapper({
  dealId,
  children,
}: Readonly<{ dealId: number; children: React.ReactNode }>) {
  const { setNodeRef, listeners, attributes, transform, isDragging } = useDraggable({
    id: dealId,
  });

  const style = {
    transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes}>
      {children}
    </div>
  );
}

export function DealCard({
  deal,
  variant,
}: Readonly<{ deal: DealWithContact; variant: ViewTypeEnum.CARD | ViewTypeEnum.LIST }>) {
  return (
    <Link href={`/deals/${deal.id}`}>
      {variant === ViewTypeEnum.CARD ? (
        <Card>
          <CardHeader>
            <CardTitle className="min-w-0 flex-1 text-sm leading-tight break-words">
              {deal.name}
            </CardTitle>
          </CardHeader>
          <CardFooter>
            <div>
              <CardDescription className="text-xs">Contact: {deal.contact.name}</CardDescription>
              <CardDescription className="text-xs">Expected: ${deal.expectedValue}</CardDescription>
            </div>
          </CardFooter>
        </Card>
      ) : (
        <Button variant="ghost" className="my-1 flex w-full text-sm">
          <CardTitle className="flex-1 text-left">{deal.name}</CardTitle>
          <div className="flex items-center gap-3">
            <Badge variant="secondary" className="bg-green-500/50 text-xs font-semibold">
              ${deal.expectedValue}
            </Badge>
            <Badge variant="secondary" className="bg-blue-500/50 text-xs font-semibold">
              {deal.contact.name}
            </Badge>
          </div>
        </Button>
      )}
    </Link>
  );
}
