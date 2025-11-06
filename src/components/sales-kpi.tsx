"use client";
import { ContactListWithCompany } from "@/app/actions/contacts";
import { DealListWithContact } from "@/app/actions/deals";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Link from "next/link";

export default function SalesKPI({ contacts, deals}:Readonly<{contacts:ContactListWithCompany,deals:DealListWithContact}>) {
  const totalContacts = contacts.length;
  const currentMonth = new Date().getMonth();
  const contactsThisMonth = contacts.filter(
    (c) => c.createdAt.getMonth() === currentMonth,
  ).length;

  const salesTarget = 50000;
  const today = new Date();
  const activeDeals = deals.filter((d) => d.closeDate > today);
  const nonActiveDeals = deals.filter((d) => d.closeDate <= today);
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
      <div>
        <Card>
          <CardHeader>
            <CardTitle>Active Deals</CardTitle>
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
                {activeDeals.length > 0 ? (
                  activeDeals.map((deal) => (
                    <TableRow key={deal.id} className="relative cursor-pointer hover:bg-muted">
                      <TableCell>{deal.name}</TableCell>
                      <TableCell>{deal.stage}</TableCell>
                      <TableCell>RM {deal.expectedValue.toLocaleString()}</TableCell>
                      <TableCell>{deal.closeDate.toLocaleDateString()}</TableCell>
                      <Link href={`/deals/${deal.id}`} className="absolute inset-0" />
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="text-muted-foreground text-center">
                      No active deals.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
      <div>
        <Card>
          <CardHeader>
            <CardTitle>Non-Active Deals</CardTitle>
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
                {nonActiveDeals.length > 0 ? (
                  nonActiveDeals.map((deal) => (
                    <TableRow key={deal.id} className="relative cursor-pointer hover:bg-muted">
                      <TableCell>{deal.name}</TableCell>
                      <TableCell>{deal.stage}</TableCell>
                      <TableCell>RM {deal.expectedValue.toLocaleString()}</TableCell>
                      <TableCell>{deal.closeDate.toLocaleDateString()}</TableCell>
                      <Link href={`/deals/${deal.id}`} className="absolute inset-0" />
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="text-muted-foreground text-center">
                      No non-active deals.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
