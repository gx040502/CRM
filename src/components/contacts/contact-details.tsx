"use client";

import { ContactWithCompany } from "@/app/actions/contacts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default function ContactDetails({ contact }: Readonly<{ contact: ContactWithCompany }>) {
  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <Card className="rounded-xl border border-gray-100 shadow-lg">
        <CardHeader className="border-b border-gray-200">
          <CardTitle className="text-2xl font-semibold">{contact.name}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-8 lg:flex-row">
            <div className="bg-white-50 flex flex-1 flex-col gap-4 rounded-lg p-6">
              <div>
                <span className="text-muted-foreground text-sm font-medium">Email</span>
                <p className="text-base font-medium text-blue-600 underline">{contact.email}</p>
              </div>
              <div>
                <span className="text-muted-foreground text-sm font-medium">Phone</span>
                <p className="text-base font-medium text-blue-600 underline">{contact.phone}</p>
              </div>
              <div>
                <span className="text-muted-foreground text-sm font-medium">Job Title</span>
                <p className="text-base font-medium">{contact.jobTitle}</p>
              </div>
              <div>
                <span className="text-muted-foreground text-sm font-medium">Company</span>
                <p className="text-base font-medium">{contact.company.name}</p>
              </div>
            </div>
            <Separator orientation="vertical" className="bg-gray-300" />
            <div className="flex flex-1 flex-col justify-center gap-6 rounded-lg border border-gray-200 bg-gray-50 p-6">
              <div>
                <span className="text-muted-foreground text-sm font-medium">Created Date</span>
                <p className="text-base font-medium">{contact.createdAt.toLocaleDateString()}</p>
              </div>
              <div>
                <span className="text-muted-foreground text-sm font-medium">Owner</span>
                <p className="text-base font-medium">{contact.owner.username}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
