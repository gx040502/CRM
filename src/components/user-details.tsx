"use client";

import { contactsData } from "@/components/user";
import { dealsData } from "@/components/user";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type User = Readonly<{
  id: number;
  name: string;
  email: string;
  role: string;
  company: string;
}>;

export default function UserDetails({ user }: Readonly<{ user: User }>) {
  // Filter contacts and deals for this specific user
  const userContacts = contactsData.filter((c) => c.owner.id === user.id);
  const userDeals = dealsData.filter((d) =>
    d.users.some((u) => u.id === user.id)
  );

  // ===== KPI CALCULATIONS =====
  const totalContacts = userContacts.length;
  const currentMonth = new Date().getMonth();
  const contactsThisMonth = userContacts.filter(
    (c) => c.createdAt.getMonth() === currentMonth
  ).length;

  const salesTarget = 50000; // fixed target, you can make it dynamic later
  const today = new Date();
  const activeDeals = userDeals.filter((d) => d.closeDate > today);
  const totalActiveDealValue = activeDeals.reduce(
    (sum, d) => sum + d.expectedValue,
    0
  );

  // ===== RENDER UI =====
  return (
    <div className="flex flex-col gap-6 p-6">
      {/* ===== KPI Cards ===== */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle>Total Contacts Added</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold">{totalContacts}</p>
            <p className="text-muted-foreground text-sm">
              {contactsThisMonth} added this month
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-md">
          <CardHeader>
            <CardTitle>Sales Target</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold">
              RM {salesTarget.toLocaleString()}
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-md">
          <CardHeader>
            <CardTitle>Total Value of Active Deals</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold">
              RM {totalActiveDealValue.toLocaleString()}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* ===== Main Layout: Tables on Left, User Info on Right ===== */}
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Left: Contacts + Deals */}
        <div className="flex-1 space-y-6">
          {/* Contacts Table */}
          <Card className="shadow-md">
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
                        <TableCell>
                          {contact.createdAt.toLocaleDateString()}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="text-center text-muted-foreground"
                      >
                        No contacts found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Deals Table */}
          <Card className="shadow-md">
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
                        <TableCell>
                          RM {deal.expectedValue.toLocaleString()}
                        </TableCell>
                        <TableCell>
                          {deal.closeDate.toLocaleDateString()}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={4}
                        className="text-center text-muted-foreground"
                      >
                        No deals found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        {/* Right: User Info Card */}
        <div className="w-full lg:w-80">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>User Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p>
                <strong>Name:</strong> {user.name}
              </p>
              <p>
                <strong>Email:</strong> {user.email}
              </p>
              <p>
                <strong>Role:</strong> {user.role}
              </p>
              <p>
                <strong>Company:</strong> {user.company}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
