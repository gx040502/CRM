import { ActivityLists } from "@/app/actions/activity";
import { ContactWithCompany } from "@/app/actions/contacts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, Phone } from "lucide-react";
import ActivityList from "../activities/activity-list";
import ActivityNew from "../activities/activity-new";

export default function ContactDetails({
  contact,
  activityList,
}: Readonly<{ contact: ContactWithCompany; activityList: ActivityLists }>) {
  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <Card className="rounded-xl border border-gray-100 shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-semibold">Contact Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid items-stretch gap-4 lg:grid-cols-3">
            <div className="lg:col-span-1">
              <Card className="h-full">
                <CardHeader>
                  <CardTitle className="text-2xl font-semibold">Personal:</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground text-md font-medium">Name:</span>
                      <p className="text-base font-medium">{contact.name}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground text-md font-medium">Job Title:</span>
                      <p className="text-base font-medium">{contact.jobTitle}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground text-md font-medium">Company:</span>
                      <p className="text-base font-medium">{contact.company.name}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            <div className="lg:col-span-1">
              <Card className="h-full">
                <CardHeader>
                  <CardTitle className="text-2xl font-semibold">Contact</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground text-md font-medium">Email:</span>
                      <p className="text-base font-medium">{contact.email}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground text-md font-medium">Phone:</span>
                      <p className="text-base font-medium">{contact.phone}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground text-md font-medium">LinkedIn:</span>
                      <p className="text-base font-medium">{contact.linkedIn}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            <div className="lg:col-span-1">
              <Card className="h-full">
                <CardHeader>
                  <CardTitle className="text-2xl font-semibold">Dates</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground text-md font-medium">Updated:</span>
                      <p className="text-base font-medium">
                        {contact.updatedAt.toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground text-md font-medium">Created:</span>
                      <p className="text-base font-medium">
                        {contact.createdAt.toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            <div className="lg:col-span-1">
              <a
                href={`https://wa.me/${contact.phone?.replace(/\D/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Card className="flex h-full cursor-pointer flex-col items-center justify-center p-6 text-center transition-colors hover:bg-gray-50">
                  <div className="flex items-center gap-2">
                    <Phone className="h-5 w-5 text-green-600" />
                    <p className="text-md font-semibold">WhatsApp</p>
                  </div>
                </Card>
              </a>
            </div>

            <div className="lg:col-span-1">
              <a
                href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(contact.email)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Card className="flex h-full cursor-pointer flex-col items-center justify-center p-6 text-center transition-colors hover:bg-gray-50">
                  <div className="flex items-center gap-2">
                    <Mail className="h-5 w-5 text-blue-600" />
                    <p className="text-md font-semibold">Email</p>
                  </div>
                </Card>
              </a>
            </div>
            <div className="lg:col-span-1">
              <a
                href={`https://teams.microsoft.com/l/meeting/new?subject=Meeting with ${encodeURIComponent(contact.name)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Card className="flex h-full cursor-pointer flex-col items-center justify-center p-6 text-center transition-colors hover:bg-gray-50">
                  <div className="flex items-center gap-2">
                    <p className="text-md font-semibold">Teams</p>
                  </div>
                </Card>
              </a>
            </div>
          </div>
        </CardContent>
      </Card>
      <ActivityList contact={contact} activityList={activityList} />
      <ActivityNew contactId={contact.id} />
    </div>
  );
}
