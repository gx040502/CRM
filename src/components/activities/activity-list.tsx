"use client";

import { ActivityLists } from "@/app/actions/activity";
import { ContactWithCompany } from "@/app/actions/contacts";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { formatDistanceToNowStrict } from "date-fns";
import { toZonedTime } from "date-fns-tz";

function formatTimeAgo(dateString: string | Date) {
  const localDate = toZonedTime(dateString, Intl.DateTimeFormat().resolvedOptions().timeZone);
  const now = new Date();
  const diffInDays = (now.getTime() - localDate.getTime()) / (1000 * 60 * 60 * 24);
  if (diffInDays > 7) return localDate.toLocaleDateString();

  return formatDistanceToNowStrict(localDate, { addSuffix: true });
}

export default function ActivityList({
  contact,
  activityList,
}: Readonly<{ contact: ContactWithCompany; activityList: ActivityLists }>) {
  const activities = activityList;

  return (
    <Card className="rounded-xl border border-gray-100 shadow-lg">
      <CardHeader>
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="lg:col-span-1">
            <CardTitle className="text-2xl font-semibold">Activity</CardTitle>
          </div>
        </div>
      </CardHeader>

      <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
        <ScrollArea className="h-60 pr-4">
          <div className="space-y-6">
            {activities.length === 0 ? (
              <div className="text-muted-foreground py-4 text-center">No activity added</div>
            ) : (
              activities.map((activity, index) => (
                <div key={index} className="grid grid-cols-[auto_1fr] gap-4">
                  <div>
                    <Avatar className="h-10 w-10 border">
                      <AvatarImage src="/placeholder-user.jpg" alt={activity.user?.username} />
                      <AvatarFallback>
                        {activity.user?.username
                          ? activity.user.username.slice(0, 2).toUpperCase()
                          : "?"}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="font-medium">
                          {activity.activityType.replace(/_/g, " ")}
                        </div>
                        <div className="text-muted-foreground text-sm">
                          {activity.activityDate.toLocaleDateString()}
                        </div>
                      </div>
                      <div className="text-muted-foreground text-right text-xs">
                        <div className="font-medium text-blue-500">{activity.user?.username}</div>
                        {formatTimeAgo(activity.createdAt)}
                      </div>
                    </div>
                    {activity.description && (
                      <div className="mt-1 text-sm text-gray-700">{activity.description}</div>
                    )}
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
