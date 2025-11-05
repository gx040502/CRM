"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {Button} from "@/components/ui/button";  
import { useRouter } from "next/navigation";
import Link from "next/link";

type Deal = Readonly<{
  id: number;
  name: string;
  stage: string;
  expectedValue: number | null;
  actualValue: number | null;
  closeDate: Date;
  contact: {
    id: number;
    name: string;
    email?: string;
    phone?: string;
    location?: string;
    jobTitle?: string;
    company?: {
      id: number;
      name: string;
    } | null;
  } | null;
  user: {
    id: string;
    username: string;
    email?: string;
    role: string;
    company: string;
  };
}>;

export default function DealDetails({ selectedDeal }: { selectedDeal: Deal }) {
  const router = useRouter();

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card className="shadow-md">
            <CardHeader className="border-b border-gray-200">
              <CardTitle className="text-3xl font-bold">{selectedDeal.name}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-col">
                <span className="text-lg font-medium text-gray-600">Stage:</span>
                <span className="text-xl font-semibold text-black">{selectedDeal.stage}</span>
              </div>

              <div className="flex flex-col">
                <span className="text-lg font-medium text-gray-600">Expected Value:</span>
                <span className="text-xl font-semibold text-black">
                  {selectedDeal.expectedValue ?? "-"}
                </span>
              </div>

              <div className="flex flex-col">
                <span className="text-lg font-medium text-gray-600">Actual Value:</span>
                <span className="text-xl font-semibold text-black">
                  {selectedDeal.actualValue ?? "-"}
                </span>
              </div>

              <div className="flex flex-col">
                <span className="text-lg font-medium text-gray-600">Close Date:</span>
                <span className="text-xl font-semibold text-black">
                  {new Date(selectedDeal.closeDate).toLocaleDateString()}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="flex flex-col gap-5 lg:col-span-1">
          {selectedDeal.contact && (
            <Card>
              <CardHeader>
                <CardTitle>Contact</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex gap-1">
                  <div className="text-muted-foreground font-medium">Name:</div>
                  <div >
                    {selectedDeal.contact.name}
                </div>
                </div>
                {selectedDeal.contact.company && (
                  <div className="flex gap-1">
                    <div className="text-muted-foreground font-medium">Company:</div>
                    <div >
                      {selectedDeal.contact.company.name}
                    </div>
                  </div>
                )}
                {selectedDeal.contact.email && (
                  <div className="flex gap-1">
                    <div className="text-muted-foreground font-medium">Email:</div>
                    <div >
                      {selectedDeal.contact.email}
                    </div>
                  </div>
                )}
                {selectedDeal.contact.phone && (
                  <div className="flex gap-1">
                    <div className="text-muted-foreground font-medium">Phone:</div>
                    <div >
                      {selectedDeal.contact.phone}
                    </div>
                  </div>
                )}
                {selectedDeal.contact.jobTitle && (
                  <div className="flex gap-1">
                    <div className="text-muted-foreground font-medium">Job Title:</div>
                    <div >
                      {selectedDeal.contact.jobTitle}
                    </div>
                  </div>
                )}
                {selectedDeal.contact.location && (
                  <div className="flex gap-1">
                    <div className="text-muted-foreground font-medium">Location:</div>
                    <div >
                      {selectedDeal.contact.location}
                    </div>
                  </div>
                )}
              </CardContent>
              <Button asChild size="sm" variant="outline" className="px-2 mt-2">
                <Link href={`/contacts/${selectedDeal.contact?.id}`}>View Details</Link>
              </Button>
            </Card>
          )}
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle >Assigned User</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex gap-1">
                <div className="text-muted-foreground font-medium">Username:</div>
                <div>
                  {selectedDeal.user.username}
                </div>
              </div>
              {selectedDeal.user.email && (
                <div className="flex gap-1">
                  <div className="text-muted-foreground font-medium">Email:</div>
                  <div>
                    {selectedDeal.user.email}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
