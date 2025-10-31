"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ContactStatus } from "@prisma/client";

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
    name: string;
    email: string;
    role: string;
  };
}>;

export default function ContactDetails({
  selectedContact,
}: Readonly<{ selectedContact: Contact }>) {
  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="flex-1">
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle>Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-1">
                  <span className="text-muted-foreground text-sm font-medium">Name</span>
                  <p className="text-base">{selectedContact.name}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-muted-foreground text-sm font-medium">Job Title</span>
                  <p className="text-base">{selectedContact.jobTitle}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-muted-foreground text-sm font-medium">Email</span>
                  <a
                    href={`mailto:${selectedContact.email}`}
                    className="text-base text-blue-600 underline"
                  >
                    {selectedContact.email}
                  </a>
                </div>
                <div className="space-y-1">
                  <span className="text-muted-foreground text-sm font-medium">Phone</span>
                  <a
                    href={`tel:${selectedContact.phone}`}
                    className="text-base text-blue-600 underline"
                  >
                    {selectedContact.phone}
                  </a>
                </div>
                <div className="space-y-1">
                  <span className="text-muted-foreground text-sm font-medium">Location</span>
                  <p className="text-base">{selectedContact.location}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-muted-foreground text-sm font-medium">Status</span>
                  <div>{selectedContact.status}</div>
                </div>
                <div className="space-y-1">
                  <span className="text-muted-foreground text-sm font-medium">Owner</span>
                  <p className="text-base">{selectedContact.owner.name}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-muted-foreground text-sm font-medium">Created Date</span>
                  <p className="text-base">{selectedContact.createdAt.toLocaleDateString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
