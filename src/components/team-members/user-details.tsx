"use client";

import { UserCardStats, UserTableData, UserWithoutPassword } from "@/app/actions/user";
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
import { useRouter } from "next/navigation";

export default function UserDetails({
  selectedUser,
  cardStats,
  tableData,
}: Readonly<{
  selectedUser: UserWithoutPassword;
  cardStats: UserCardStats;
  tableData: UserTableData;
}>) {
  const router = useRouter();

  const contactList = tableData.userContacts;
  const dealList = tableData.userDeals;

  const salesTarget = 50000;
  const totalActiveDealValue = 50000;

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardDescription>Total Contacts Added</CardDescription>
            <CardTitle className="text-2xl font-bold">{cardStats.totalContacts}</CardTitle>
          </CardHeader>
          <CardFooter>
            <CardDescription>{cardStats.contactsThisMonth} added this month</CardDescription>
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
              <CardTitle>User contacts</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Job Title</TableHead>
                    <TableHead>Company</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {contactList.length > 0 ? (
                    contactList.map((contact) => (
                      <TableRow
                        key={contact.email}
                        onClick={() => router.push(`/contacts/${contact.id}`)}
                        className="hover:bg-accent cursor-pointer transition-colors"
                      >
                        <TableCell className="font-medium">{contact.name}</TableCell>
                        <TableCell>{contact.email}</TableCell>
                        <TableCell>{contact.jobTitle}</TableCell>
                        <TableCell>{contact.company.name}</TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center">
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
                    <TableHead>Actual Value</TableHead>
                    <TableHead>Close Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dealList.length > 0 ? (
                    dealList.map((deal) => (
                      <TableRow key={deal.id}>
                        <TableCell>{deal.name}</TableCell>
                        <TableCell>{deal.stage}</TableCell>
                        <TableCell>RM {deal.expectedValue.toLocaleString()}</TableCell>
                        <TableCell>
                          {deal.actualValue ? `RM ${deal.actualValue.toLocaleString()}` : "N/A"}
                        </TableCell>
                        <TableCell>{deal.closeDate.toLocaleDateString()}</TableCell>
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
