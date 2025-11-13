"use client";

import { ActivityLists } from "@/app/actions/activity";
import { AlertDialog, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { formatDistanceToNowStrict } from "date-fns";
import { toZonedTime } from "date-fns-tz";
import ActivityModal from "./activity-modal";

type ActivityListProps<T> = {
  activityList: T;
  contactId?: number;
  dealId?: number;
  showAddCommentButton?: boolean;
};

export default function ActivityList<T extends ActivityLists>({
  activityList,
  contactId,
  dealId,
  showAddCommentButton,
}: Readonly<ActivityListProps<T>>) {
  const activities = activityList;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Activity</CardTitle>
          {showAddCommentButton && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button>Add Comment</Button>
              </AlertDialogTrigger>
              <ActivityModal contactId={contactId} dealId={dealId} />
            </AlertDialog>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-60 pr-4">
          <div className="space-y-6">
            {activities.length === 0 ? (
              <div className="text-center">
                <CardDescription>No activities found.</CardDescription>
              </div>
            ) : (
              activities.map((activity) => (
                <div key={activity.id} className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <Avatar>
                      <AvatarImage src="/placeholder-user.jpg" alt={activity.user?.username} />
                      <AvatarFallback>
                        {activity.user?.username
                          ? activity.user.username.slice(0, 2).toUpperCase()
                          : "?"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col text-sm">
                      <div className="flex flex-row items-center gap-2">
                        <CardTitle>{activity.user?.username}</CardTitle>
                        <CardDescription className="text-xs">
                          Post {formatTimeAgo(activity.createdAt)}
                        </CardDescription>
                      </div>
                      {activity.description && <div>{activity.description}</div>}
                    </div>
                  </div>
                  <div className="flex flex-col items-end">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="bg-blue-500/50 text-xs font-semibold">
                        {activity.activityType.split("_").join(" ")}
                      </Badge>
                      <Badge variant="secondary" className="bg-green-500/50 text-xs font-semibold">
                        {activity.activityDate.toLocaleDateString()}
                      </Badge>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
          <ScrollBar orientation="vertical" />
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

function formatTimeAgo(dateString: string | Date) {
  const localDate = toZonedTime(dateString, Intl.DateTimeFormat().resolvedOptions().timeZone);
  const now = new Date();
  const diffInDays = (now.getTime() - localDate.getTime()) / (1000 * 60 * 60 * 24);
  if (diffInDays > 7) return localDate.toLocaleDateString();

  return formatDistanceToNowStrict(localDate, { addSuffix: true });
}
