"use client";

import { UserWithoutPassword } from "@/app/actions/user";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { contactsData } from "@/data/contactsData";
import { dealsData } from "@/data/dealsData";
import { useRouter } from "next/navigation";

export default function UserDetails({
  selectedUser,
}: Readonly<{ selectedUser: UserWithoutPassword }>) {
  const router = useRouter();

  const userContacts = contactsData.filter((c) => String(c.owner.id) === String(selectedUser.id));
  const userDeals = dealsData.filter((d) =>
    d.users.some((u) => String(u.id) === String(selectedUser.id)),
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
        <Card>
          <CardHeader>
            <CardDescription>Total Contacts Added</CardDescription>
            <CardTitle className="text-2xl font-bold">{totalContacts}</CardTitle>
          </CardHeader>
          <CardFooter>
            <CardDescription>{contactsThisMonth} added this month</CardDescription>
          </CardFooter>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Sales Target</CardDescription>
            <CardTitle className="text-2xl font-bold">RM {salesTarget}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Total Value of Active Deals</CardDescription>
            <CardTitle className="text-2xl font-bold">RM {totalActiveDealValue}</CardTitle>
          </CardHeader>
        </Card>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="flex flex-col gap-4 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>User created contacts</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Job Title</TableHead>
                    <TableHead>Company</TableHead>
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
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center">
                        <CardDescription>No users found.</CardDescription>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Associated Deals</CardTitle>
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
                      <TableCell colSpan={4} className="text-center">
                        <CardDescription>No deals found.</CardDescription>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>User Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="space-y-1">
                <CardTitle>Name</CardTitle>
                <CardDescription>{selectedUser.username}</CardDescription>
              </div>
              <div className="space-y-1">
                <CardTitle>Email</CardTitle>
                <CardDescription>{selectedUser.email}</CardDescription>
              </div>
              <div className="space-y-1">
                <CardTitle>Role</CardTitle>
                <CardDescription>{selectedUser.role}</CardDescription>
              </div>
              <div className="space-y-1">
                <CardTitle>Company</CardTitle>
                <CardDescription>{selectedUser.company}</CardDescription>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
