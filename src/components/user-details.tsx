"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { contactsData } from "@/data/contactsData";
import { dealsData } from "@/data/dealsData";
import { useRouter } from "next/navigation";

type User = Readonly<{
  id: string;
  username: string;
  email: string;
  role: string;
  company: string;
  createdAt: Date;
  updatedAt: Date;
}>;

export default function UserDetails({ selectedUser }: Readonly<{ selectedUser: User }>) {
  const router = useRouter();
  const userContacts = contactsData.filter(
    (c) => String(c.owner.id) === String(selectedUser.id)
  );
  const userDeals = dealsData.filter(
    (d) => d.users.some((u) => String(u.id) === String(selectedUser.id))
  );
  const totalContacts = userContacts.length;
  const currentMonth = new Date().getMonth();
  const contactsThisMonth = userContacts.filter(
    (c) => c.createdAt.getMonth() === currentMonth,
  ).length;
  const salesTarget = 50000; 
  const today = new Date();
  const activeDeals = userDeals.filter((d) => d.closeDate > today);
  const totalActiveDealValue = activeDeals.reduce((sum, d) => sum + d.expectedValue, 0);

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle>Total Contacts Added</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold">{totalContacts}</p>
            <p className="text-muted-foreground text-sm">{contactsThisMonth} added this month</p>
          </CardContent>
        </Card>
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle>Sales Target</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold">RM {salesTarget.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle>Total Value of Active Deals</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold">RM {totalActiveDealValue.toLocaleString()}</p>
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle>Contacts Created by {selectedUser.username}</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableCaption>A list of your recent contacts.</TableCaption>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Job Title</TableHead>
                    <TableHead>Company</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Location</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {userContacts.length > 0 ? (
                    userContacts.map((contact) => (
                      <TableRow
                        key={contact.email}
                        onClick={() => router.push(`/contacts/${contact.id}`)}
                        className="hover:bg-accent cursor-pointer transition-colors"
                      >
                        <TableCell className="font-medium">{contact.name}</TableCell>
                        <TableCell>{contact.email}</TableCell>
                        <TableCell>{contact.phone}</TableCell>
                        <TableCell>{contact.jobTitle}</TableCell>
                        <TableCell>{contact.company}</TableCell>
                        <TableCell>{contact.status}</TableCell>
                        <TableCell className="text-right">{contact.location}</TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={7} className="py-4 text-center text-gray-500">
                        No contacts found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle>Deals Associated with {selectedUser.username}</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Deal Name</TableHead>
                    <TableHead>Stage</TableHead>
                    <TableHead>Expected Value</TableHead>
                    <TableHead>Close Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {userDeals.length > 0 ? (
                    userDeals.map((deal) => (
                      <TableRow key={deal.id}>
                        <TableCell>{deal.name}</TableCell>
                        <TableCell>{deal.stage}</TableCell>
                        <TableCell>RM {deal.expectedValue.toLocaleString()}</TableCell>
                        <TableCell>{deal.closeDate.toLocaleDateString()}</TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={4} className="text-muted-foreground text-center">
                        No deals found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
        <div className="lg:col-span-1">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>User Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex gap-1">
                <span className="text-muted-foreground font-medium">Name:</span>
                <span>{selectedUser.username}</span>
              </div>
              <div className="flex gap-1">
                <span className="text-muted-foreground font-medium">Email:</span>
                <span>{selectedUser.email}</span>
              </div>
              <div className="flex gap-1">
                <span className="text-muted-foreground font-medium">Role:</span>
                <span>{selectedUser.role}</span>
              </div>
              <div className="flex gap-1">
                <span className="text-muted-foreground font-medium">Company:</span>
                <span>{selectedUser.company}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
