"use client";

import { ActivityLists } from "@/app/actions/activities";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { formatDistanceToNowStrict } from "date-fns";
import { toZonedTime } from "date-fns-tz";
import { Pencil } from "lucide-react";
import { useState } from "react";
import ActivityEditModal from "./activity-edit-modal";
import ActivityFormModal from "./activity-form-modal";

type ActivityListProps<T> = {
  activityList: T;
  userId: string;
  contactId?: number;
  dealId?: number;
  showAddCommentButton?: boolean;
};

export default function ActivityList<T extends ActivityLists>({
  activityList,
  userId,
  contactId,
  dealId,
  showAddCommentButton,
}: Readonly<ActivityListProps<T>>) {
  const activities = activityList;

  const [openAddModal, setOpenAddModal] = useState(false);
  const [openEditModalId, setOpenEditModalId] = useState<number | null>(null);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center">
          <CardTitle>Activity</CardTitle>
          <div className="ml-auto">
            {showAddCommentButton && (
              <Dialog open={openAddModal} onOpenChange={setOpenAddModal}>
                <DialogTrigger asChild>
                  <Button>Add Comment</Button>
                </DialogTrigger>
                <ActivityFormModal
                  contactId={contactId}
                  dealId={dealId}
                  setOpenEditModal={setOpenAddModal}
                />
              </Dialog>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="h-75 overflow-y-auto">
        <div className="space-y-6">
          {activities.length === 0 ? (
            <div className="text-center">
              <CardDescription>No activities found.</CardDescription>
            </div>
          ) : (
            activities.map((activity) => (
              <div key={activity.id} className="group relative space-y-2">
                <div className="flex flex-row items-center gap-2">
                  <Avatar>
                    <AvatarFallback className="text-sm">
                      {activity.user?.username
                        ? activity.user.username.slice(0, 2).toUpperCase()
                        : "?"}
                    </AvatarFallback>
                  </Avatar>
                  <CardTitle className="text-sm">{activity.user?.username}</CardTitle>
                  <CardDescription className="text-xs">
                    Post {formatTimeAgo(activity.updatedAt)}
                  </CardDescription>
                  <div className="ml-auto space-x-2">
                    <Badge variant="secondary" className="bg-blue-500/50 text-xs font-semibold">
                      {activity.type.split("_").join(" ")}
                    </Badge>
                    <Badge variant="secondary" className="bg-green-500/50 text-xs font-semibold">
                      {activity.date.toLocaleDateString()}
                    </Badge>
                  </div>
                </div>
                <div className="text-sm break-words whitespace-normal">{activity.description}</div>
                {activity.userId === userId && (
                  <Dialog
                    open={openEditModalId === activity.id}
                    onOpenChange={(open) => setOpenEditModalId(open ? activity.id : null)}
                  >
                    <DialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 -bottom-3 opacity-0 transition-opacity group-hover:opacity-100"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                    </DialogTrigger>
                    <ActivityEditModal
                      activity={activity}
                      openEditModal={openEditModalId === activity.id}
                      setOpenEditModal={(open) => setOpenEditModalId(open ? activity.id : null)}
                    />
                  </Dialog>
                )}
              </div>
            ))
          )}
        </div>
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
