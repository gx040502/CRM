"use client";

import { taskWithUser } from "@/app/actions/tasks";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function TaskDetails({ task }: Readonly<{ task: taskWithUser }>) {
  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <Card>
        <CardHeader>
          <CardTitle>{task.title}</CardTitle>
        </CardHeader>
        <CardContent>
          <CardDescription>Stage: {task.status}</CardDescription>
          <CardDescription>Description: {task.description}</CardDescription>
          <CardDescription>Start Date: {task.startDate?.toLocaleDateString()}</CardDescription>
          <CardDescription>Due Date: {task.dueDate?.toLocaleDateString()}</CardDescription>
        </CardContent>
      </Card>
    </div>
  );
}
