"use client";

import { Activity } from "@/app/actions/activity";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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

type ActivityListProps<T> = {
  activityList: T;
};

export default function ActivityList<T extends Array<Activity>>({
  activityList,
}: Readonly<ActivityListProps<T>>) {
  const activities = activityList;

  return (
    <Card>
      <CardHeader>
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="lg:col-span-1">
            <CardTitle>Activity</CardTitle>
          </div>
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
                <div
                  key={index}
                  className="flex items-start justify-between border-b pb-3 last:border-b-0"
                >
                  {/* Left: Activity type, date, description */}
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-blue-100 px-2 py-1 text-xs font-semibold text-blue-800">
                        {activity.activityType.replace(/_/g, " ")}
                      </span>
                      <span className="rounded bg-green-100 px-2 py-1 text-xs text-gray-800">
                        {activity.activityDate.toLocaleDateString()}
                      </span>
                    </div>
                    {activity.description && (
                      <div className="text-sm text-gray-700">{activity.description}</div>
                    )}
                  </div>

                  {/* Right: Avatar, username, post time */}
                  <div className="flex flex-col items-end text-right">
                    <div className="flex items-center gap-2">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src="/placeholder-user.jpg" alt={activity.user?.username} />
                        <AvatarFallback>
                          {activity.user?.username
                            ? activity.user.username.slice(0, 2).toUpperCase()
                            : "?"}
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
