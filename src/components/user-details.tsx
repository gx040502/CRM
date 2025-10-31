"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { contactsData } from "@/components/user";
import { dealsData } from "@/components/user";

type User = Readonly<{
  id: number;
  name: string;
  email: string;
  role: string;
  company: string;
}>;

export default function UserDetails({ user }: Readonly<{ user: User }>) {
  // Filter contacts and deals owned by this user
  const userContacts = contactsData.filter((c) => c.owner.id === user.id);
  const userDeals = dealsData.filter((d) => d.users.some((u) => u.id === user.id));

  return (
    <div className="flex flex-col gap-8 p-6">
      {/* User Info */}
      <div className="flex justify-end">
        <Card className="w-80 shadow-lg">
          <CardHeader>
            <CardTitle>User Info</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p><strong>Name:</strong> {user.name}</p>
            <p><strong>Email:</strong> {user.email}</p>
            <p><strong>Role:</strong> {user.role}</p>
            <p><strong>Company:</strong> {user.company}</p>
          </CardContent>
        </Card>
      </div>

      {/* Contacts Table */}
      <Card>
        <CardHeader>
          <CardTitle>Contacts Created by {user.name}</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Company</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created At</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {userContacts.length > 0 ? (
                userContacts.map((contact, index) => (
                  <TableRow key={index}>
                    <TableCell>{contact.name}</TableCell>
                    <TableCell>{contact.company}</TableCell>
                    <TableCell>{contact.email}</TableCell>
                    <TableCell>{contact.status}</TableCell>
                    <TableCell>{contact.createdAt.toLocaleDateString()}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground">
                    No contacts found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Deals Table */}
      <Card>
        <CardHeader>
          <CardTitle>Deals Associated with {user.name}</CardTitle>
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
                userDeals.map((deal, index) => (
                  <TableRow key={index}>
                    <TableCell>{deal.name}</TableCell>
                    <TableCell>{deal.stage}</TableCell>
                    <TableCell>RM {deal.expectedValue.toLocaleString()}</TableCell>
                    <TableCell>{deal.closeDate.toLocaleDateString()}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground">
                    No deals found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
