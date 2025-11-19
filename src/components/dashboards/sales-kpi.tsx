"use client";
import { ContactListWithCompany } from "@/app/actions/contacts";
import { DealListWithContact } from "@/app/actions/deals";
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
import { formatMYRCurrency } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { User } from "@/app/actions/users";
import { ACTIVE_STATUS, NON_ACTIVE_STATUS } from "@/types/enums/deal-status";


export default function SalesKPI({
  contacts,
  deals,
}: Readonly<{ contacts: ContactListWithCompany; deals: DealListWithContact }>) {
  const router = useRouter();
  const totalContacts = contacts.length;
  const currentMonth = new Date().getMonth();
  const contactsThisMonth = contacts.filter((c) => c.createdAt.getMonth() === currentMonth).length;

  const salesTarget = 50000;

  const activeDeals = deals.filter((deal) =>
      (Object.values(ACTIVE_STATUS) as string[]).includes(deal.stage)
    );
  const nonActiveDeals = deals.filter((deal) => (Object.values(NON_ACTIVE_STATUS) as string[]).includes(deal.stage));
  const totalActiveDealValue = activeDeals.reduce((sum, deal) => sum + deal.expectedValue, 0);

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
            <CardTitle className="text-2xl font-bold break-words whitespace-normal">
              {formatMYRCurrency(salesTarget)}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Total Value of Active Deals</CardDescription>
            <CardTitle className="text-2xl font-bold break-words whitespace-normal">
              {formatMYRCurrency(totalActiveDealValue)}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>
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
                    className="hover:bg-muted relative cursor-pointer"
                    onClick={() => router.push(`/deals/${deal.id}`)}
                  >
                    <TableCell>{deal.name}</TableCell>
                    <TableCell>{deal.stage}</TableCell>
                    <TableCell>{formatMYRCurrency(deal.expectedValue)}</TableCell>
                    <TableCell>{deal.closeDate.toLocaleDateString()}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="text-center">
                    <CardDescription>No active deals.</CardDescription>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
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
                    className="hover:bg-muted relative cursor-pointer"
                    onClick={() => router.push(`deals/${deal.id}`)}
                  >
                    <TableCell>{deal.name}</TableCell>
                    <TableCell>{deal.stage}</TableCell>
                    <TableCell>{formatMYRCurrency(deal.expectedValue)}</TableCell>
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
  );
}
