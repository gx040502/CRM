"use client";

import { TaskListWithUser, updateTaskStage } from "@/app/actions/tasks";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TaskStatus } from "@/lib/types/prisma";
import { useViewStore } from "@/stores/view-store";
import { TaskStatusEnum } from "@/types/enums/task-status";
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
import { format } from "date-fns";
import { ChevronRight, Ellipsis, LayoutGrid, List, PlusIcon, SearchIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { default as TaskEditModal } from "./task-edit-modal";

const TASK_STATUSES = Object.keys(TaskStatus) as Array<keyof typeof TaskStatus>;

type Task = TaskListWithUser[number];

export default function TaskList({
  taskList,
  userLayouts,
}: Readonly<{
  taskList: TaskListWithUser;
  userLayouts: Record<string, ViewTypeEnum> | undefined;
}>) {
  const [tasks, setTasks] = useState(taskList);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [search, setSearch] = useState("");

  const viewStore = useViewStore();
  const currentView = viewStore.views.tasks ?? userLayouts?.tasks ?? ViewTypeEnum.KANBAN;

  const handleViewChange = (value: string) => {
    viewStore.setView("tasks", value as ViewTypeEnum);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    const taskId = active.id as number;
    const newStatus = over.id as TaskStatus;

    setTasks((prevTasks) =>
      prevTasks.map((task) => (task.id === taskId ? { ...task, status: newStatus } : task)),
    );
    setActiveId(null);

    try {
      await updateTaskStage(taskId, newStatus);
    } catch (error) {
      console.error("Failed to update task status:", error);
    }
  };

  const filteredTasks = tasks.filter((task) =>
    task.title.toLowerCase().includes(search.toLowerCase()),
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
            placeholder="Search tasks..."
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
            <Link href={`/tasks/new`}>
              <PlusIcon />
              Add Task
            </Link>
          </Button>
        </div>
      </div>
      <TabsContent value={ViewTypeEnum.KANBAN}>
        <KanbanView
          tasks={filteredTasks}
          activeId={activeId}
          setActiveId={setActiveId}
          onDragEnd={handleDragEnd}
        />
      </TabsContent>
      <TabsContent value={ViewTypeEnum.LIST}>
        <ListView
          tasks={filteredTasks}
          activeId={activeId}
          setActiveId={setActiveId}
          onDragEnd={handleDragEnd}
        />
      </TabsContent>
    </Tabs>
  );
}

interface ViewProps {
  tasks: Task[];
  activeId: number | null;
  setActiveId: (id: number | null) => void;
  onDragEnd: (event: DragEndEvent) => void;
}

function KanbanView({ tasks, activeId, setActiveId, onDragEnd }: Readonly<ViewProps>) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));
  const activeTask = tasks.find((task) => task.id === activeId);

  return (
    <div className="flex h-full flex-nowrap items-start gap-6 overflow-x-auto">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={(event) => setActiveId(event.active.id as number)}
        onDragEnd={onDragEnd}
      >
        {TASK_STATUSES.map((status) => (
          <KanbanColumn
            key={status}
            status={status}
            title={TaskStatusEnum[status]}
            tasks={tasks.filter((task) => task.status === status)}
          />
        ))}
        <DragOverlay>
          {activeTask && <TaskCard task={activeTask} variant={ViewTypeEnum.CARD} />}
        </DragOverlay>
      </DndContext>
    </div>
  );
}

interface KanbanColumnProps {
  status: keyof typeof TaskStatus;
  title: string;
  tasks: Task[];
}

function KanbanColumn({ status, title, tasks }: Readonly<KanbanColumnProps>) {
  const { setNodeRef } = useDroppable({ id: status });

  return (
    <div className="flex h-full w-[300px] flex-shrink-0 flex-col shadow-none">
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CardTitle className="text-sm">{title}</CardTitle>
          <CardDescription className="text-xs">{tasks.length}</CardDescription>
        </div>
      </div>
      <div ref={setNodeRef} className="space-y-2">
        {tasks.map((task) => (
          <DraggableWrapper key={task.id} taskId={task.id}>
            <TaskCard task={task} variant={ViewTypeEnum.CARD} />
          </DraggableWrapper>
        ))}
      </div>
    </div>
  );
}

function ListView({ tasks, activeId, setActiveId, onDragEnd }: Readonly<ViewProps>) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));
  const activeTask = tasks.find((task) => task.id === activeId);

  return (
    <div className="w-full space-y-2">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={(event) => setActiveId(event.active.id as number)}
        onDragEnd={onDragEnd}
      >
        {TASK_STATUSES.map((status) => (
          <ListSection
            key={status}
            status={status}
            title={TaskStatusEnum[status]}
            tasks={tasks.filter((task) => task.status === status)}
          />
        ))}
        <DragOverlay>
          {activeTask && <TaskCard task={activeTask} variant={ViewTypeEnum.LIST} />}
        </DragOverlay>
      </DndContext>
    </div>
  );
}

function ListSection({
  status,
  title,
  tasks,
}: Readonly<{ status: keyof typeof TaskStatus; title: string; tasks: Task[] }>) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  const [isOpen, setIsOpen] = useState(tasks.length > 0);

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
            <CardDescription className="text-xs">{tasks.length}</CardDescription>
          </div>
        </CollapsibleTrigger>
        <CollapsibleContent>
          {tasks.map((task) => (
            <DraggableWrapper key={task.id} taskId={task.id}>
              <TaskCard task={task} variant={ViewTypeEnum.LIST} />
            </DraggableWrapper>
          ))}
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
}

function DraggableWrapper({
  taskId,
  children,
}: Readonly<{ taskId: number; children: React.ReactNode }>) {
  const { setNodeRef, listeners, attributes, transform, isDragging } = useDraggable({
    id: taskId,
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

export function TaskCard({
  task,
  variant,
}: Readonly<{ task: Task; variant: ViewTypeEnum.CARD | ViewTypeEnum.LIST }>) {
  const [openEditModal, setOpenEditModal] = useState(false);
  const userInitials = task.user.username.slice(0, 2).toUpperCase();
  const dueDate = task.dueDate ? format(new Date(task.dueDate), "MMM d") : null;

  return (
    <Dialog open={openEditModal} onOpenChange={setOpenEditModal}>
      <DialogTrigger asChild>
        {variant === ViewTypeEnum.CARD ? (
          <Card className="cursor-pointer">
            <CardHeader>
              <CardTitle className="min-w-0 flex-1 text-sm leading-tight break-words">
                {task.title}
              </CardTitle>
            </CardHeader>
            <CardFooter>
              <div className="flex w-full items-center justify-between">
                <Avatar className="h-5 w-5 text-[10px]">
                  <AvatarFallback>{userInitials}</AvatarFallback>
                </Avatar>
                <CardDescription className="text-xs">{dueDate}</CardDescription>
              </div>
            </CardFooter>
          </Card>
        ) : (
          <Button variant="ghost" className="my-1 flex w-full text-sm">
            <CardTitle className="flex-1 text-left">{task.title}</CardTitle>
            <div className="flex items-center gap-3">
              <Avatar className="h-5 w-5 text-[10px]">
                <AvatarFallback>{userInitials}</AvatarFallback>
              </Avatar>
              <CardDescription className="text-xs">{dueDate}</CardDescription>
            </div>
          </Button>
        )}
      </DialogTrigger>
      <TaskEditModal
        task={task}
        openEditModal={openEditModal}
        setOpenEditModal={setOpenEditModal}
      />
    </Dialog>
  );
}
