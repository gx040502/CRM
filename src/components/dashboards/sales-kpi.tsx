"use client";
import { ContactListWithCompany } from "@/app/actions/contacts";
import { DealListWithContact } from "@/app/actions/deals";
import { UserList } from "@/app/actions/users";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DealStatus, UserRole } from "@/lib/types/prisma";
import { formatMYRCurrency } from "@/lib/utils";
import { ActiveStatusEnum, DealStatusEnum, NonActiveStatusEnum } from "@/types/enums/deal-status";
import { useRouter } from "next/navigation";

export default function SalesKPI({
  contacts,
  deals,
  userLists,
}: Readonly<{
  contacts: ContactListWithCompany;
  deals: DealListWithContact;
  userLists: UserList;
}>) {
  const router = useRouter();
  const totalContacts = contacts.length;
  const currentMonth = new Date().getMonth();
  const contactsThisMonth = contacts.filter((c) => c.createdAt.getMonth() === currentMonth).length;

  const salesTarget = userLists.reduce((total, user) => total + (user.salesTarget || 0), 0);
  const currentSalesTarget = deals.filter((deal) => deal.stage === DealStatus.WON);
  const totalCurrentSalesTargetAcc = currentSalesTarget.reduce(
    (total, deal) => total + (deal.actualValue || 0),
    0,
  );

  const activeDeals = deals.filter((deal) =>
    (Object.values(ActiveStatusEnum) as string[]).includes(deal.stage),
  );
  const nonActiveDeals = deals.filter((deal) =>
    (Object.values(NonActiveStatusEnum) as string[]).includes(deal.stage),
  );
  const totalActiveDealValue = activeDeals.reduce((sum, deal) => sum + deal.expectedValue, 0);

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <div className="flex flex-row items-center justify-between">
              <CardDescription>Total Contacts Added</CardDescription>
              <HoverCard>
                <HoverCardTrigger asChild>
                  <Badge className="h-5 min-w-5 cursor-pointer rounded-full px-1 font-mono tabular-nums">
                    i
                  </Badge>
                </HoverCardTrigger>
                <HoverCardContent className="w-80">
                  <div className="flex justify-between gap-4">
                    <div className="space-y-1">
                      <CardTitle>Total Contacts</CardTitle>
                      <CardDescription>
                        Total number of all{" "}
                        <span className="text-foreground font-medium">contacts</span> for both the
                        overall and the current month for{" "}
                        <span className="text-foreground font-medium">each business units</span>.
                      </CardDescription>
                    </div>
                  </div>
                </HoverCardContent>
              </HoverCard>
            </div>
            <CardTitle className="text-2xl font-bold">{totalContacts}</CardTitle>
          </CardHeader>
          <CardFooter>
            <CardDescription>{contactsThisMonth} added this month</CardDescription>
          </CardFooter>
        </Card>
        <Card>
          <CardHeader className="flex flex-col gap-2">
            <div className="flex w-full items-center justify-between">
              <CardDescription>Sales Target</CardDescription>
              <HoverCard>
                <HoverCardTrigger asChild>
                  <Badge className="h-5 min-w-5 cursor-pointer rounded-full px-1 font-mono tabular-nums">
                    i
                  </Badge>
                </HoverCardTrigger>
                <HoverCardContent className="w-80">
                  <div className="flex justify-between gap-4">
                    <div className="space-y-1">
                      <CardTitle>Sales Target</CardTitle>
                      <CardDescription>
                        Sales target of each user and their current sales they had accumulated.
                      </CardDescription>
                      <div className="text-sm">
                        <span className="font-semibold">Roles included:</span>
                        <ul className="text-muted-foreground mt-1 list-inside list-disc space-y-1">
                          {[UserRole.MEMBER, UserRole.MANAGER].map((role) => (
                            <li key={role}>{role}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </HoverCardContent>
              </HoverCard>
            </div>
            <CardTitle className="w-full text-2xl font-bold break-words whitespace-normal">
              {formatMYRCurrency(salesTarget)}
            </CardTitle>
          </CardHeader>
          <CardFooter>
            <CardDescription>
              Current: {formatMYRCurrency(totalCurrentSalesTargetAcc)}
            </CardDescription>
          </CardFooter>
        </Card>
        <Card>
          <CardHeader className="flex flex-col gap-2">
            <div className="flex w-full items-center justify-between">
              <CardDescription>Total Value of Active Deals</CardDescription>
              <HoverCard>
                <HoverCardTrigger asChild>
                  <Badge className="h-5 min-w-5 cursor-pointer rounded-full px-1 font-mono tabular-nums">
                    i
                  </Badge>
                </HoverCardTrigger>
                <HoverCardContent className="w-80 p-4">
                  <div className="flex flex-col gap-3">
                    <CardTitle>Total Active Deals</CardTitle>
                    <CardDescription>
                      Total value of all{" "}
                      <span className="text-foreground font-medium">active deals</span> for the
                      overall pipeline from every{" "}
                      <span className="text-foreground font-medium">MEMBER</span> including{" "}
                      <span className="text-foreground font-medium">MANAGER</span>
                    </CardDescription>
                    <div className="text-sm">
                      <span className="font-semibold">Includes stages:</span>
                      <ul className="text-muted-foreground mt-1 list-inside list-disc space-y-1">
                        {[
                          DealStatusEnum.QUALIFIED,
                          DealStatusEnum.FOLLOW_UP,
                          DealStatusEnum.MEETING_PRESENTATION,
                          DealStatusEnum.DEMO_POC,
                          DealStatusEnum.PROPOSAL_SENT,
                          DealStatusEnum.NEGOTIATION,
                        ].map((stage) => (
                          <li key={stage}>{stage}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </HoverCardContent>
              </HoverCard>
            </div>
            <CardTitle className="w-full text-2xl font-bold break-words whitespace-normal">
              {formatMYRCurrency(totalActiveDealValue)}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <div className="flex flex-row items-center justify-between">
            <CardTitle>Active Deals</CardTitle>
            <HoverCard>
              <HoverCardTrigger asChild>
                <Badge className="h-5 min-w-5 cursor-pointer rounded-full px-1 font-mono tabular-nums">
                  i
                </Badge>
              </HoverCardTrigger>
              <HoverCardContent className="w-80 p-4">
                <div className="flex flex-col gap-3">
                  <CardTitle>List of Active Deals</CardTitle>
                  <CardDescription>
                    A table of <span className="text-foreground font-medium">active deals</span>{" "}
                    showing atributes such as name, stage, expected and actual value.
                  </CardDescription>
                  <div className="text-sm">
                    <span className="font-semibold">Includes stages:</span>
                    <ul className="text-muted-foreground mt-1 list-inside list-disc space-y-1">
                      {[
                        DealStatusEnum.QUALIFIED,
                        DealStatusEnum.FOLLOW_UP,
                        DealStatusEnum.MEETING_PRESENTATION,
                        DealStatusEnum.DEMO_POC,
                        DealStatusEnum.PROPOSAL_SENT,
                        DealStatusEnum.NEGOTIATION,
                      ].map((stage) => (
                        <li key={stage}>{stage}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </HoverCardContent>
            </HoverCard>
          </div>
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
          <div className="flex flex-row items-center justify-between">
            <CardTitle>Non-Active Deals</CardTitle>
            <HoverCard>
              <HoverCardTrigger asChild>
                <Badge className="h-5 min-w-5 cursor-pointer rounded-full px-1 font-mono tabular-nums">
                  i
                </Badge>
              </HoverCardTrigger>
              <HoverCardContent className="w-80 p-4">
                <div className="flex flex-col gap-3">
                  <CardTitle>List of Non-Active Deals</CardTitle>
                  <CardDescription>
                    A table of <span className="text-foreground font-medium">non-active deals</span>{" "}
                    showing atributes such as name, stage, expected and actual value.
                  </CardDescription>
                  <div className="text-sm">
                    <span className="font-semibold">Includes stages:</span>
                    <ul className="text-muted-foreground mt-1 list-inside list-disc space-y-1">
                      {[
                        DealStatusEnum.NEW,
                        DealStatusEnum.CONTACTED,
                        DealStatusEnum.INTERESTED,
                        DealStatusEnum.DELAYED,
                        DealStatusEnum.PROPOSAL_SENT,
                        DealStatusEnum.LOST,
                      ].map((stage) => (
                        <li key={stage}>{stage}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </HoverCardContent>
            </HoverCard>
          </div>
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
