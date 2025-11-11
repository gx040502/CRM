"use client";

import { CompanyActivityLists } from "@/app/actions/activity";
import { CompanyWithContactsAndDeals } from "@/app/actions/companies";
import ActivityList from "@/components/activities/activity-list";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DealStatus } from "@/types/enums/deal-status";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function CompanyDetails({
  company,
  activityList,
}: Readonly<{ company: CompanyWithContactsAndDeals; activityList: CompanyActivityLists }>) {
  const router = useRouter();
  const contactList = company.contacts;
  const dealList = company.contacts.flatMap((contact) => contact.deals);

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="flex flex-col gap-4 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Contacts</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Job Title</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {contactList.length > 0 ? (
                    contactList.map((contact) => (
                      <TableRow
                        key={contact.id}
                        onClick={() => router.push(`/contacts/${contact.id}`)}
                        className="hover:bg-accent cursor-pointer transition-colors"
                      >
                        <TableCell>{contact.name}</TableCell>
                        <TableCell>{contact.email}</TableCell>
                        <TableCell>{contact.phone}</TableCell>
                        <TableCell>{contact.jobTitle}</TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center">
                        <CardDescription>No contacts found.</CardDescription>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Deals</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Deal</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Stage</TableHead>
                    <TableHead>Expected Value (RM)</TableHead>
                    <TableHead>Actual Value (RM)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dealList.length > 0 ? (
                    dealList.map((deal) => (
                      <TableRow
                        key={deal.id}
                        onClick={() => router.push(`/deals/${deal.id}`)}
                        className="hover:bg-accent cursor-pointer transition-colors"
                      >
                        <TableCell>{deal.name}</TableCell>
                        <TableCell>
                          {
                            contactList.find((contact) =>
                              contact.deals.some((d) => d.id === deal.id),
                            )?.name
                          }
                        </TableCell>
                        <TableCell>{DealStatus[deal.stage]}</TableCell>
                        <TableCell>RM{deal.expectedValue}</TableCell>
                        <TableCell>{deal.actualValue ? `RM${deal.actualValue}` : "-"}</TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center">
                        <CardDescription>No deals found.</CardDescription>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          <ActivityList
            activityList={
              "contacts" in activityList
                ? activityList.contacts.flatMap((contact) => contact.activities)
                : activityList
            } showAddCommentButton={false}
          />
        </div>
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Company Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="space-y-1">
                <CardTitle>Name</CardTitle>
                <CardDescription>{company.name}</CardDescription>
              </div>
              <div className="space-y-1">
                <CardTitle>Company Registration Number</CardTitle>
                <CardDescription>{company.registrationNumber}</CardDescription>
              </div>
              <div className="space-y-1">
                <CardTitle>Industry</CardTitle>
                <CardDescription>{company.industry}</CardDescription>
              </div>
              <div className="space-y-1">
                <CardTitle>Website</CardTitle>
                <CardDescription>
                  {company.website ? (
                    <Link href={company.website} target="_blank" rel="noopener noreferrer">
                      {company.website}
                    </Link>
                  ) : (
                    <div>NA</div>
                  )}
                </CardDescription>
              </div>
              <div className="space-y-1">
                <CardTitle>Address</CardTitle>
                <CardDescription>{company.address ?? "NA"}</CardDescription>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
