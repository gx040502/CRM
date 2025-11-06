"use client";

import { TaskListWithUser, updateTaskStage } from "@/app/actions/task";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { dealsData } from "@/data/dealsData";
import { TaskStatus } from "@prisma/client";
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
import { format } from "date-fns";
import Link from "next/link";

const TASK_STATUSES = Object.keys(TaskStatus) as Array<keyof typeof TaskStatus>;
type Task = TaskListWithUser[number];

export default function Task({ taskList }: Readonly<{ taskList: TaskListWithUser }>) {
  const [tasks, setTasks] = useState(taskList);
  const [activeId, setActiveId] = useState<number | null>(null);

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
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={(e) => setActiveId(e.active.id as number)}
      onDragEnd={onDragEnd}
    >
      <div className="flex items-start gap-4 p-4">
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
        <Button size="icon" variant="ghost">
          <CirclePlus />
        </Button>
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
            <Badge className={getStatusColor(task.status)}>{task.status.replace(/_/g, " ")}</Badge>
          </div>
          <div className="text-xs text-muted-foreground flex justify-between">
            <span>Start: {start}</span>
            <span>Due: {due}</span>
          </div>
          {task.user && (
            <div className="text-xs text-gray-600 italic">
              Assigned to: <span className="font-medium">{task.user.username}</span>
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
