"use client";
import { contactsData } from "@/components/contacts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const dealsData = [
  {
    id: 1,
    name: "ASPL Web Revamp",
    stage: "Proposal Sent",
    expectedValue: 20000,
    actualValue: null,
    closeDate: new Date("2025-12-15"),
  },
  {
    id: 2,
    name: "PixeVision App Design",
    stage: "Negotiation",
    expectedValue: 15000,
    actualValue: null,
    closeDate: new Date("2025-11-30"),
  },
  {
    id: 3,
    name: "OpenRE Integration",
    stage: "Closed Won",
    expectedValue: 30000,
    actualValue: 30000,
    closeDate: new Date("2025-09-15"),
  },
  {
    id: 4,
    name: "NextGen Consultancy",
    stage: "Closed Lost",
    expectedValue: 12000,
    actualValue: 0,
    closeDate: new Date("2025-08-20"),
  },
];

const totalContacts = contactsData.length;
const currentMonth = new Date().getMonth();
const contactsThisMonth = contactsData.filter(
  (c) => c.createdAt.getMonth() === currentMonth,
).length;

const salesTarget = 50000;
const today = new Date();
const activeDeals = dealsData.filter((d) => d.closeDate > today);
const nonActiveDeals = dealsData.filter((d) => d.closeDate <= today);
const totalActiveDealValue = activeDeals.reduce((sum, d) => sum + d.expectedValue, 0);

export default function SalesKPI() {
  return (
    <div className="flex flex-col gap-6 p-6">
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
                    <TableRow
                      key={deal.id}
                      className="hover:bg-accent cursor-pointer transition-colors"
                      onClick={() => alert(`Clicked on ${deal.name} (simulate redirect)`)}
                    >
                      <TableCell>{deal.name}</TableCell>
                      <TableCell>{deal.stage}</TableCell>
                      <TableCell>RM {deal.expectedValue.toLocaleString()}</TableCell>
                      <TableCell>{deal.closeDate.toLocaleDateString()}</TableCell>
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
                    <TableRow
                      key={deal.id}
                      className="hover:bg-accent cursor-pointer transition-colors"
                      onClick={() => alert(`Clicked on ${deal.name} (simulate redirect)`)}
                    >
                      <TableCell>{deal.name}</TableCell>
                      <TableCell>{deal.stage}</TableCell>
                      <TableCell>RM {deal.expectedValue.toLocaleString()}</TableCell>
                      <TableCell>{deal.closeDate.toLocaleDateString()}</TableCell>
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
