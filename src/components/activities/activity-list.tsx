"use client";

import { Activity } from "@/app/actions/activity";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { formatDistanceToNowStrict } from "date-fns";
import { toZonedTime } from "date-fns-tz";
import { Badge } from "../ui/badge";
import { useState } from "react";
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogCancel, AlertDialogAction } from "@/components/ui/alert-dialog";
import ActivityForm from "../activities/activity-form"; 
import { Button } from "../ui/button";

function formatTimeAgo(dateString: string | Date) {
  const localDate = toZonedTime(dateString, Intl.DateTimeFormat().resolvedOptions().timeZone);
  const now = new Date();
  const diffInDays = (now.getTime() - localDate.getTime()) / (1000 * 60 * 60 * 24);
  if (diffInDays > 7) return localDate.toLocaleDateString();

  return formatDistanceToNowStrict(localDate, { addSuffix: true });
}

type ActivityListProps<T> = {
  activityList: T;
  contactId?: number;
  dealId?: number;
  showAddCommentButton?: boolean; 
};

export default function ActivityList<T extends Array<Activity>>({
  activityList,
  contactId,
  dealId,
  showAddCommentButton,
}: Readonly<ActivityListProps<T>>) {
  const activities = activityList;
  const [open, setOpen] = useState(false);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Activity</CardTitle>
          {showAddCommentButton && (
            <AlertDialog open={open} onOpenChange={setOpen}>
              <AlertDialogTrigger asChild>
                <Button className="ml-auto">Add Comment</Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Add a Comment</AlertDialogTitle>
                  <ActivityForm contactId={contactId} dealId={dealId} />
                  <div className="flex gap-2 mt-4">
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                  </div>
                </AlertDialogHeader>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </CardHeader>

      <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
        <ScrollArea className="h-60 pr-4">
          <div className="space-y-4">
            {activities.length === 0 ? (
              <CardDescription className="col-span-full py-8 text-center">
                No activities found.
              </CardDescription>
            ) : (
              activities.map((activity, index) => (
                <div key={index} className="flex items-start justify-between border-b pb-3 last:border-b-0">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="bg-blue-200 px-2 py-1 text-xs font-semibold">
                        {activity.activityType.replace(/_/g, " ")}
                      </Badge>
                      <Badge variant="secondary" className="bg-green-200 px-2 py-1 text-xs font-semibold">
                        {activity.activityDate.toLocaleDateString()}
                      </Badge>
                    </div>
                    {activity.description && (
                      <div className="px-2 py-1 text-sm text-gray-700">{activity.description}</div>
                    )}
                  </div>

                  <div className="flex flex-col items-end text-right">
                    <div className="flex items-center gap-2">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src="/placeholder-user.jpg" alt={activity.user?.username} />
                        <AvatarFallback>
                          {activity.user?.username ? activity.user.username.slice(0, 2).toUpperCase() : "?"}
                        </AvatarFallback>
                      </Avatar>
                      <span className="font-medium text-blue-600">{activity.user?.username}</span>
                    </div>
                    <span className="mt-1 text-xs text-gray-400">
                      Post {formatTimeAgo(activity.createdAt)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
          <ScrollBar orientation="vertical" />
        </ScrollArea>

        
      </div>
    </Card>
  );
}