"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ContactStatus } from "@prisma/client";
import { Separator } from "./ui/separator";

type Contact = Readonly<{
  id: number;
  name: string;
  email: string;
  phone: string;
  jobTitle: string;
  company: string;
  status: ContactStatus;
  location: string;
  createdAt: Date;
  owner: {
    id: number;
    username: string;
    email: string;
    role: string;
  };
}>;

export default function ContactDetails({
  selectedContact,
}: Readonly<{ selectedContact: Contact }>) {
  return (
    <div className="flex flex-col gap-6 p-6">
      <Card className="rounded-xl border border-gray-100 shadow-lg">
        <CardHeader className="border-b border-gray-200">
          <CardTitle className="text-2xl font-semibold">{selectedContact.name}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-8 lg:flex-row">
            <div className="bg-white-50 flex flex-1 flex-col gap-4 rounded-lg p-6">
              <div>
                <span className="text-muted-foreground text-sm font-medium">Email</span>
                <p className="text-base font-medium text-blue-600 underline">
                  {selectedContact.email}
                </p>
              </div>
              <div>
                <span className="text-muted-foreground text-sm font-medium">Phone</span>
                <p className="text-base font-medium text-blue-600 underline">
                  {selectedContact.phone}
                </p>
              </div>
              <div>
                <span className="text-muted-foreground text-sm font-medium">Job Title</span>
                <p className="text-base font-medium">{selectedContact.jobTitle}</p>
              </div>
              <div>
                <span className="text-muted-foreground text-sm font-medium">Company</span>
                <p className="text-base font-medium">{selectedContact.company}</p>
              </div>
              <div>
                <span className="text-muted-foreground text-sm font-medium">Location</span>
                <p className="text-base font-medium">{selectedContact.location}</p>
              </div>
            </div>
            <Separator orientation="vertical" className="bg-gray-300" />
            <div className="flex flex-1 flex-col justify-center gap-6 rounded-lg border border-gray-200 bg-gray-50 p-6">
              <div>
                <span className="text-muted-foreground text-sm font-medium">Status</span>
                <p className="text-2xl font-bold text-gray-900">
                  {selectedContact.status.replace("_", " ")}
                </p>
              </div>
              <div>
                <span className="text-muted-foreground text-sm font-medium">Created Date</span>
                <p className="text-base font-medium">
                  {selectedContact.createdAt.toLocaleDateString()}
                </p>
              </div>
              <div>
                <span className="text-muted-foreground text-sm font-medium">Owner</span>
                <p className="text-base font-medium">{selectedContact.owner.username}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
