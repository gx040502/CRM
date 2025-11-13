"use client";

import { ActivityLists } from "@/app/actions/activity";
import { DealDetailWithContactAndUser } from "@/app/actions/deals";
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
import Link from "next/link";

export default function DealDetails({
  selectedDeal,
  activityList,
}: Readonly<{ selectedDeal: DealDetailWithContactAndUser; activityList: ActivityLists }>) {
  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="flex flex-col gap-4 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-3xl">{selectedDeal.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>Stage: {selectedDeal.stage}</CardDescription>
              <CardDescription>Expected Value: {selectedDeal.expectedValue}</CardDescription>
              <CardDescription>Actual Value: {selectedDeal.actualValue ?? "N/A"}</CardDescription>
              <CardDescription>
                Close Date: {selectedDeal.closeDate?.toLocaleDateString()}
              </CardDescription>
            </CardContent>
          </Card>
          <ActivityList
            activityList={activityList}
            contactId={selectedDeal.contact.id}
            dealId={selectedDeal.id}
            showAddCommentButton={true}
          />
        </div>
        <div className="flex flex-col gap-4 lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Contact</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>Name: {selectedDeal.contact.name}</CardDescription>
              <CardDescription>Company: {selectedDeal.contact.company.name}</CardDescription>
              <CardDescription>Email: {selectedDeal.contact.email}</CardDescription>
              <CardDescription>Phone: {selectedDeal.contact.phone}</CardDescription>
              <CardDescription>Job Title: {selectedDeal.contact.jobTitle}</CardDescription>
            </CardContent>
            <CardFooter className="flex-col">
              <Button asChild variant="outline" className="w-full">
                <Link href={`/contacts/${selectedDeal.contact.id}`}>View Details</Link>
              </Button>
            </CardFooter>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Assigned User</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>Username: {selectedDeal.user.username}</CardDescription>
              <CardDescription>Email: {selectedDeal.user.email}</CardDescription>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
