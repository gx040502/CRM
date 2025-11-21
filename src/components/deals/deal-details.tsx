"use client";

import { ActivityLists } from "@/app/actions/activities";
import { Deal, DealCoreRelations } from "@/app/actions/deals";
import ActivityList from "@/components/activities/activity-list";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { SessionUser } from "@/lib/auth";
import { DealStatus } from "@/lib/types/prisma";
import { formatMYRCurrency, isManagerOrAdmin } from "@/lib/utils";
import { Pencil } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import DealEditModal from "./deal-edit-modal";

export default function DealDetails({
  deal,
  dealCoreRelations,
  activityList,
  userList,
  contactList,
  userId,
  user,
}: Readonly<{
  deal: Deal;
  dealCoreRelations: DealCoreRelations;
  activityList: ActivityLists;
  userList: { value: string; label: string }[];
  contactList: { value: number; label: string }[];
  userId: string;
  user: SessionUser;
}>) {
  const [openEditModal, setOpenEditModal] = useState(false);
  const isPrivilegedUser = isManagerOrAdmin(user.role) || user.id === deal.ownerId;
  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-2 flex flex-col">
          <ActivityList
            activityList={activityList}
            userId={userId}
            contactId={dealCoreRelations.contact.id}
            dealId={deal.id}
            showAddCommentButton={true}
          />
        </div>
        <div className="flex flex-col gap-4 lg:col-span-1">
          <Card>
            <CardHeader className="grid grid-cols-2 items-center">
              <CardTitle>Deal Info</CardTitle>
              {isPrivilegedUser && (
                <Dialog open={openEditModal} onOpenChange={setOpenEditModal}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="ml-auto">
                      <Pencil />
                      Edit
                    </Button>
                  </DialogTrigger>
                  <DealEditModal
                    deal={deal}
                    contactList={contactList}
                    userList={userList}
                    openEditModal={openEditModal}
                    setOpenEditModal={setOpenEditModal}
                  />
                </Dialog>
              )}
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="space-y-1">
                <CardTitle>Name</CardTitle>
                <CardDescription>{deal.name}</CardDescription>
              </div>
              <div className="space-y-1">
                <CardTitle>Stage</CardTitle>
                <CardDescription>{DealStatus[deal.stage]}</CardDescription>
              </div>
              <div className="space-y-1">
                <CardTitle>Expected Value</CardTitle>
                <CardDescription>{formatMYRCurrency(deal.expectedValue)}</CardDescription>
              </div>
              <div className="space-y-1">
                <CardTitle>Actual Value</CardTitle>
                <CardDescription>
                  {deal.actualValue ? formatMYRCurrency(deal.actualValue) : "NA"}
                </CardDescription>
              </div>
              <div className="space-y-1">
                <CardTitle>Close Date</CardTitle>
                <CardDescription>{deal.closeDate?.toLocaleDateString()}</CardDescription>
              </div>
              <Separator />
              <div className="space-y-1">
                <CardTitle>Deal Owner</CardTitle>
                <CardDescription>{dealCoreRelations.owner.username}</CardDescription>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Contact</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="space-y-1">
                <CardTitle>Name</CardTitle>
                <CardDescription>{dealCoreRelations.contact.name}</CardDescription>
              </div>
              <div className="space-y-1">
                <CardTitle>Job Title</CardTitle>
                <CardDescription>{dealCoreRelations.contact.jobTitle}</CardDescription>
              </div>
              <div className="space-y-1">
                <CardTitle>Company Name</CardTitle>
                <CardDescription>{dealCoreRelations.contact.company.name}</CardDescription>
              </div>
            </CardContent>
            <CardFooter>
              <Button asChild variant="outline" className="w-full">
                <Link href={`/contacts/${dealCoreRelations.contact.id}`}>View Details</Link>
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
