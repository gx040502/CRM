"use client";

import { TaskListWithUser, updateTaskStage } from "@/app/actions/task";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { dealsData } from "@/data/dealsData";
import { TaskStatus } from "@prisma/client";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { useRouter } from "next/navigation";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
import { useState } from "react";
import { format } from "date-fns";
import Link from "next/link";
import { useTaskViewStore } from "@/stores/task-view-store";
import { TaskViewToggle } from "../task-view-toggle";
import { ViewType } from "@/types/enums/view-type";

const TASK_STATUSES = Object.keys(TaskStatus) as Array<keyof typeof TaskStatus>;
type Task = TaskListWithUser[number];

export default function Task({ taskList }: Readonly<{ taskList: TaskListWithUser }>) {
  const [tasks, setTasks] = useState(taskList);
  const [activeId, setActiveId] = useState<number | null>(null);
  const { view } = useTaskViewStore(); 
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  const onDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;
    const taskId = active.id as number;
    const newStatus = over.id as TaskStatus;

    setTasks((prev) =>
      prev.map((task) => (task.id === taskId ? { ...task, status: newStatus } : task)),
    );
    setActiveId(null);
    try {
      await updateTaskStage(taskId, newStatus);
    } catch (err) {
      console.error("Error saving stage:", err);
    }
  };


  const activeTask = tasks.find((d) => d.id === activeId);

  return (
    <div className="p-4">
      <div className="flex justify-end mb-4">
        <TaskViewToggle />
      </div>
      {view === ViewType.KANBAN ? (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={(e) => setActiveId(e.active.id as number)}
          onDragEnd={onDragEnd}
        >
          <div className="flex items-start gap-4">
            {TASK_STATUSES.map((status) => (
              <Column
                key={status}
                id={status}
                title={status.replace(/_/g, " ")}
                tasks={tasks.filter((d) => d.status === status)}
              />
            ))}
          </div>
          <DragOverlay>{activeTask && <TaskCard task={activeTask} />}</DragOverlay>
        </DndContext>
      ) : (
        <ListView tasks={tasks} setTasks={setTasks} />
      )}
    </div>
  );
}

function Column({
  id,
  title,
  tasks,
}: Readonly<{
  id: keyof typeof TaskStatus;
  title: string;
  tasks: Task[];
}>) {
  const { setNodeRef } = useDroppable({ id });

  return (
    <Card ref={setNodeRef} className="min-w-[260px] shadow-none">
      <CardHeader className="flex items-center justify-between px-3">
        <CardTitle className="flex items-center gap-2 text-sm font-bold">
          {title}
          <Badge variant="outline">{tasks.length}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 px-3">
        {tasks.map((task) => (
          <DraggableTask key={task.id} task={task} />
        ))}
      </CardContent>
    </Card>
  );
}

function DraggableTask({ task }: Readonly<{ task: Task }>) {
  const { setNodeRef, listeners, attributes, transform, isDragging } = useDraggable({
    id: task.id,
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
      <TaskCard task={task} />
    </div>
  );
}

function getStatusColor(status: TaskStatus) {
  switch (status) {
    case "NOT_STARTED":
      return "bg-gray-200 text-gray-800";
    case "PLANNING":
      return "bg-blue-100 text-blue-700";
    case "IN_PROGRESS":
      return "bg-yellow-100 text-yellow-700";
    case "REVIEW":
      return "bg-purple-100 text-purple-700";
    case "COMPLETED":
      return "bg-green-100 text-green-700";
    case "CANCELLED":
      return "bg-red-100 text-red-700";
    case "KIV":
      return "bg-orange-100 text-orange-700";
    case "ON_HOLD":
      return "bg-pink-100 text-pink-700";
    default:
      return "bg-gray-100 text-gray-800";
  }
}

export function TaskCard({ task }: Readonly<{ task: Task }>) {
  const start = task.startDate
    ? format(new Date(task.startDate), "dd MMM yyyy")
    : "No start date";
  const due = task.dueDate
    ? format(new Date(task.dueDate), "dd MMM yyyy")
    : "No due date";

  return (
    <Link href={`/task/${task.id}`}>
      <Card className="cursor-grab border shadow-sm hover:shadow-md transition-all active:cursor-grabbing">
        <CardContent className="space-y-2 p-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold line-clamp-1">{task.title}</h4>
            <Badge className={getStatusColor(task.status)}>
              {task.status.replace(/_/g, " ")}
            </Badge>
          </div>

          <div className="text-xs text-muted-foreground flex flex-col">
            <span>Start: {start}</span>
            <span>Due: {due}</span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

function ListView({
  tasks,
  setTasks,
}: Readonly<{ tasks: Task[]; setTasks: React.Dispatch<React.SetStateAction<Task[]>> }>) {
  return (
    <DndContext
      collisionDetection={closestCorners}
      onDragEnd={async (event) => {
        const { active, over } = event;
        if (!over) return;

        const taskId = active.id as number;
        const newStatus = over.id as TaskStatus;

        setTasks((prev) =>
          prev.map((task) => (task.id === taskId ? { ...task, status: newStatus } : task))
        );

        try {
          await updateTaskStage(taskId, newStatus);
        } catch (err) {
          console.error("Error updating status:", err);
        }
      }}
    >
      <div className="flex flex-col gap-8">
        {TASK_STATUSES.map((status) => (
          <ListStatusSection
            key={status}
            id={status}
            title={status.replace(/_/g, " ")}
            tasks={tasks.filter((t) => t.status === status)}
          />
        ))}
      </div>
    </DndContext>
  );
}

function ListStatusSection({
  id,
  title,
  tasks,
}: Readonly<{
  id: keyof typeof TaskStatus;
  title: string;
  tasks: Task[];
}>) {
  const { setNodeRef } = useDroppable({ id });
  const [search, setSearch] = useState("");

  const filteredTasks = tasks.filter(
    (task) =>
      task.title.toLowerCase().includes(search.toLowerCase()) ||
      task.description?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Card ref={setNodeRef} className="shadow-sm">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            {title}
            <Badge variant="outline">{tasks.length}</Badge>
          </CardTitle>
        </div>

        {/* ✅ Move search bar here for better layout */}
        <InputGroup className="w-full sm:w-64">
          <InputGroupInput
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <InputGroupAddon className="flex h-10 items-center">
          </InputGroupAddon>
        </InputGroup>
      </CardHeader>

      <CardContent>
        <Table>
          <TableCaption>A list of tasks under {title.toLowerCase()}.</TableCaption>
          <TableBody>
            {filteredTasks.length > 0 ? (
              filteredTasks.map((task) => <ListDraggableRow key={task.id} task={task} />)
            ) : (
              <TableRow>
                <TableCell colSpan={4} className="py-4 text-center text-gray-500">
                  No tasks found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

function ListDraggableRow({ task }: Readonly<{ task: Task }>) {
  const { setNodeRef, listeners, attributes, transform, isDragging } = useDraggable({
    id: task.id,
  });

  const start = task.startDate
    ? format(new Date(task.startDate), "dd MMM yyyy")
    : "No start date";
  const due = task.dueDate ? format(new Date(task.dueDate), "dd MMM yyyy") : "No due date";
   const router = useRouter();
  return (
      <TableRow
        ref={setNodeRef}
        style={{
          transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
          opacity: isDragging ? 0.5 : 1,
          cursor: "grab",
        }}
        {...listeners}
        {...attributes}
        className="transition-colors hover:bg-muted cursor-pointer active:cursor-grabbing"
        onClick={() => router.push(`/task/${task.id}`)}
      >
        <TableCell className="font-medium">
          <Link
            href={`/task/${task.id}`}
            className="block w-full h-full text-primary hover:underline"
          >
            {task.title}
          </Link>
        </TableCell>
        <TableCell className="text-muted-foreground">{start}</TableCell>
        <TableCell className="text-muted-foreground">{due}</TableCell>
        <TableCell>
          <Badge className={getStatusColor(task.status)}>
            {task.status.replace(/_/g, " ")}
          </Badge>
        </TableCell>
      </TableRow>

  );
}

