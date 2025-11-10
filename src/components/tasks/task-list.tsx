"use client";

import { TaskListWithUser, updateTaskStage } from "@/app/actions/tasks";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
import { TaskStatus } from "@/lib/types/prisma";
import { useViewStore } from "@/stores/view-store";
import { TaskStatus as TaskStatusEnum } from "@/types/enums/task-status";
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
import { format } from "date-fns";
import { ChevronRight, Ellipsis, LayoutGrid, List, PlusIcon, SearchIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

const TASK_STATUSES = Object.keys(TaskStatus) as Array<keyof typeof TaskStatus>;

type Task = TaskListWithUser[number];

export default function TaskList({ taskList }: Readonly<{ taskList: TaskListWithUser }>) {
  const [tasks, setTasks] = useState(taskList);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const { layout, hasHydrated, setLayout } = useViewStore();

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
    <div className="flex h-full flex-col overflow-x-auto p-4 pt-0">
      <div className="grid grid-cols-5 gap-2 pb-4">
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
            <Link href={`/tasks/new`}>
              <PlusIcon />
              Add Task
            </Link>
          </Button>
        </div>
      </div>
      {!hasHydrated ? null : layout === ViewType.KANBAN ? (
        <KanbanView
          tasks={filteredTasks}
          activeId={activeId}
          setActiveId={setActiveId}
          onDragEnd={handleDragEnd}
        />
      ) : (
        <ListView tasks={filteredTasks} onDragEnd={handleDragEnd} />
      )}
    </div>
  );
}

interface KanbanViewProps {
  tasks: Task[];
  activeId: number | null;
  setActiveId: (id: number | null) => void;
  onDragEnd: (event: DragEndEvent) => void;
}

function KanbanView({ tasks, activeId, setActiveId, onDragEnd }: Readonly<KanbanViewProps>) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));
  const activeTask = tasks.find((task) => task.id === activeId);

  return (
    <div className="flex flex-nowrap items-start gap-6">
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
        <DragOverlay>{activeTask && <TaskCard task={activeTask} />}</DragOverlay>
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
    <div className="flex h-[calc(100vh-17vh)] w-[300px] flex-shrink-0 flex-col shadow-none">
      <div className="mb-2 flex items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <div className="text-semibold text-sm">{title}</div>
          <div className="text-muted-foreground text-xs">{tasks.length}</div>
        </CardTitle>
      </div>
      <div ref={setNodeRef} className="space-y-2 overflow-x-hidden overflow-y-auto pr-2">
        {tasks.map((task) => (
          <DraggableTaskCard key={task.id} task={task} />
        ))}
      </div>
    </div>
  );
}

function DraggableTaskCard({ task }: Readonly<{ task: Task }>) {
  const { setNodeRef, listeners, attributes, transform, isDragging } = useDraggable({
    id: task.id,
  });

  const style = {
    transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes}>
      <TaskCard task={task} />
    </div>
  );
}

export function TaskCard({ task }: Readonly<{ task: Task }>) {
  const userInitials = task.user.username.slice(0, 2).toUpperCase();

  return (
    <Link href={`/tasks/${task.id}`}>
      <Card>
        <CardContent className="flex flex-col">
          <div className="flex flex-row items-start gap-2">
            <CardTitle className="min-w-0 flex-1 text-sm leading-tight break-words">
              {task.title}
            </CardTitle>
          </div>
          <div className="flex items-center justify-end">
            <Avatar className="h-5 w-5 text-[10px]">
              <AvatarFallback>{userInitials}</AvatarFallback>
            </Avatar>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

interface ListViewProps {
  tasks: Task[];
  onDragEnd: (event: DragEndEvent) => void;
}

function ListView({ tasks, onDragEnd }: Readonly<ListViewProps>) {
  return (
    <DndContext collisionDetection={closestCorners} onDragEnd={onDragEnd}>
      <div className="w-full space-y-2">
        {TASK_STATUSES.map((status) => (
          <ListStatusSection
            key={status}
            status={status}
            title={TaskStatusEnum[status]}
            tasks={tasks.filter((task) => task.status === status)}
          />
        ))}
      </div>
    </DndContext>
  );
}

interface ListStatusSectionProps {
  status: keyof typeof TaskStatus;
  title: string;
  tasks: Task[];
}

function ListStatusSection({ status, title, tasks }: Readonly<ListStatusSectionProps>) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  const [isOpen, setIsOpen] = useState(tasks.length > 0);

  const triggerClassName = `bg-muted hover:bg-muted/80 flex cursor-pointer items-center gap-2 rounded-md px-3 py-3 transition-all ${
    isOver ? "outline outline-2 outline-blue-500" : ""
  }`;

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <div ref={setNodeRef}>
        <CollapsibleTrigger asChild>
          <div className={triggerClassName}>
            <ChevronRight
              className="text-muted-foreground h-3 w-3 transition-transform duration-200 data-[state=open]:rotate-90"
              data-state={isOpen ? "open" : "closed"}
            />
            <div className="text-xs font-semibold">{title}</div>
            <div className="text-muted-foreground text-xs">{tasks.length}</div>
          </div>
        </CollapsibleTrigger>
        <CollapsibleContent>
          {tasks.map((task) => (
            <ListTaskRow key={task.id} task={task} />
          ))}
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
}

function ListTaskRow({ task }: Readonly<{ task: Task }>) {
  const { setNodeRef, listeners, attributes, transform } = useDraggable({
    id: task.id,
  });

  const dueDate = task.dueDate ? format(new Date(task.dueDate), "MMM d") : null;
  const userInitials = task.user.username.slice(0, 2).toUpperCase();

  const style = {
    transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
  };

  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes}>
      <Link
        href={`/tasks/${task.id}`}
        className="group hover:bg-accent mt-1 flex items-center rounded-md py-2 text-sm transition-colors"
      >
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className="ml-2 min-w-0 flex-1 font-medium">{task.title}</div>
        </div>
        <div className="mr-4 flex items-center gap-3">
          <Avatar className="h-5 w-5 text-[10px]">
            <AvatarFallback>{userInitials}</AvatarFallback>
          </Avatar>
          {dueDate && <div className="text-muted-foreground text-xs">{dueDate}</div>}
        </div>
      </Link>
    </div>
  );
}
