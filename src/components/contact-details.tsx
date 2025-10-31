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
      <Card className="shadow-lg rounded-xl border border-gray-100">
        <CardHeader className="border-b border-gray-200">
          <CardTitle className="text-2xl font-semibold">{selectedContact.name}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Left Column Box */}
            <div className="flex-1 flex flex-col gap-4 p-6 bg-white-50 rounded-lg">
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

            {/* Divider */}
            <div className="w-px bg-gray-300"></div>

            {/* Right Column Box */}
            <div className="flex-1 flex flex-col gap-6 p-6 bg-gray-50 border border-gray-200 rounded-lg justify-center">
              <div>
                <span className="text-muted-foreground text-sm font-medium">Status</span>
                <p className="text-2xl font-bold text-gray-900">
                  {selectedContact.status.replace("_", " ")}
                </p>
              </div>
              <div>
                <span className="text-muted-foreground text-sm font-medium">Created Date</span>
                <p className="text-base font-medium">{selectedContact.createdAt.toLocaleDateString()}</p>
              </div>
              <div>
                <span className="text-muted-foreground text-sm font-medium">Owner</span>
                <p className="text-base font-medium">{selectedContact.owner.name}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
