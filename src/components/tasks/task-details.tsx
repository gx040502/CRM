"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { taskWithUser } from "@/app/actions/task";

export default function TaskDetails({
  selectedTask,
}: Readonly<{ selectedTask: taskWithUser }>) {
  if (!selectedTask) {
    return (
      <div className="flex justify-center items-center h-full text-gray-500">
        No task details available.
      </div>
    );
  }
  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card className="shadow-md">
            <CardHeader className="border-b border-gray-200">
              <CardTitle className="text-3xl font-bold">
                {selectedTask.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-col">
                <span className="text-lg font-medium text-gray-600">Stage:</span>
                <span className="text-xl font-semibold text-black">
                  {selectedTask.status.replace(/_/g, " ")}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-medium text-gray-600">
                  Description:
                </span>
                <span className="text-xl font-semibold text-black">
                  {selectedTask.description ?? "-"}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-medium text-gray-600">
                  Start Date:
                </span>
                <span className="text-xl font-semibold text-black">
                   {selectedTask.startDate
                    ? new Date(selectedTask.startDate).toLocaleDateString()
                    : "-"}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-medium text-gray-600">
                  Close Date:
                </span>
                <span className="text-xl font-semibold text-black">
                  {selectedTask.dueDate
                    ? new Date(selectedTask.dueDate).toLocaleDateString()
                    : "-"}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="flex flex-col gap-5 lg:col-span-1">
          {selectedTask.user && (
            <Card>
              <CardHeader>
                <CardTitle>Contact</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex gap-1">
                  <div className="text-muted-foreground font-medium">Name:</div>
                  <div>{selectedTask.user.username}</div>
                </div>
                <Button asChild size="sm" variant="outline" className="px-2 mt-2">
                  <Link href={`/users/${selectedTask.user.id}`}>
                    View Details
                  </Link>
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
