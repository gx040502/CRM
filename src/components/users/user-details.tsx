"use client";

import { User, UserCardStats, UserTableData } from "@/app/actions/users";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SessionUser } from "@/lib/auth";
import { DealStatus } from "@/lib/types/prisma";
import { formatMYRCurrency, isAdmin } from "@/lib/utils";
import { BusinessUnitEnum } from "@/types/enums/business-unit";
import { ActiveStatusEnum, DealStatusEnum } from "@/types/enums/deal-status";
import { Pencil } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import UserEditModal from "./user-edit-modal";

export default function UserDetails({
  user,
  selectedUser,
  cardStats,
  tableData,
}: Readonly<{
  selectedUser: User;
  cardStats: UserCardStats;
  tableData: UserTableData;
  user: SessionUser;
}>) {
  const router = useRouter();
  const [openEditModal, setOpenEditModal] = useState(false);
  const isPrivilegedUser = isAdmin(user.role) || user.id === selectedUser.id;

  const contactList = tableData.userContacts;

  const dealList = tableData.userDeals;
  const activeDeals = dealList.filter((deal) =>
    (Object.values(ActiveStatusEnum) as string[]).includes(deal.stage),
  );
  const totalActiveDealValue = activeDeals.reduce(
    (total, deal) => total + (deal.expectedValue || 0),
    0,
  );

  const salesTargetAcc = dealList.filter((deal) => deal.stage === DealStatus.WON);
  const totalSalesTargetAcc = salesTargetAcc.reduce(
    (total, deal) => total + (deal.actualValue || 0),
    0,
  );

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="flex flex-col gap-4 lg:col-span-2">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-col gap-2">
                <div className="flex w-full items-center justify-between">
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
                            User own total number of all{" "}
                            <span className="text-foreground font-medium">contacts</span> for both
                            the overall and the current month.
                          </CardDescription>
                        </div>
                      </div>
                    </HoverCardContent>
                  </HoverCard>
                </div>
                <CardTitle className="w-full text-2xl font-bold break-words whitespace-normal">
                  {cardStats.totalContacts}
                </CardTitle>
              </CardHeader>
              <CardFooter>
                <CardDescription>{cardStats.contactsThisMonth} added this month</CardDescription>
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
                            User own{" "}
                            <span className="text-foreground font-medium">sales target</span> and
                            their <span className="text-foreground font-medium">curent sales</span>{" "}
                            they had accumulated.
                          </CardDescription>
                        </div>
                      </div>
                    </HoverCardContent>
                  </HoverCard>
                </div>
                <CardTitle className="w-full text-2xl font-bold break-words whitespace-normal">
                  {formatMYRCurrency(selectedUser.salesTarget)}
                </CardTitle>
              </CardHeader>
              <CardFooter>
                <CardDescription>Current: {formatMYRCurrency(totalSalesTargetAcc)}</CardDescription>
              </CardFooter>
            </Card>
            <Card>
              <CardHeader>
                <div className="flex flex-row items-center justify-between">
                  <CardDescription>Total Active Deals Value</CardDescription>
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
                          User own total value of all{" "}
                          <span className="text-foreground font-medium">active deals</span>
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
                <CardTitle className="text-2xl font-bold">
                  {formatMYRCurrency(totalActiveDealValue)}
                </CardTitle>
              </CardHeader>
            </Card>
          </div>
          <Card>
            <CardHeader>
              <div className="flex flex-row items-center justify-between">
                <CardTitle>User contacts</CardTitle>
                <HoverCard>
                  <HoverCardTrigger asChild>
                    <Badge className="h-5 min-w-5 cursor-pointer rounded-full px-1 font-mono tabular-nums">
                      i
                    </Badge>
                  </HoverCardTrigger>
                  <HoverCardContent className="w-80 p-4">
                    <div className="flex flex-col gap-3">
                      <CardTitle>List of Contacts</CardTitle>
                      <CardDescription>
                        A table of <span className="text-foreground font-medium">contacts</span>{" "}
                        showing attributes such as name, email, job title, and company for user.
                      </CardDescription>
                    </div>
                  </HoverCardContent>
                </HoverCard>
              </div>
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
              <div className="flex flex-row items-center justify-between">
                <CardTitle>Associated Deals</CardTitle>
                <HoverCard>
                  <HoverCardTrigger asChild>
                    <Badge className="h-5 min-w-5 cursor-pointer rounded-full px-1 font-mono tabular-nums">
                      i
                    </Badge>
                  </HoverCardTrigger>
                  <HoverCardContent className="w-80 p-4">
                    <div className="flex flex-col gap-3">
                      <CardTitle>List of Deals</CardTitle>
                      <CardDescription>
                        A table of <span className="text-foreground font-medium">deals</span>{" "}
                        showing attributes such as name, stage, expected and actual value for user.
                      </CardDescription>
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
                    <TableHead>Actual Value</TableHead>
                    <TableHead>Close Date</TableHead>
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
                        <TableCell>{deal.stage}</TableCell>
                        <TableCell>{formatMYRCurrency(deal.expectedValue)}</TableCell>
                        <TableCell>
                          {deal.actualValue ? formatMYRCurrency(deal.actualValue) : "N/A"}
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
            <CardHeader className="grid grid-cols-2 items-center">
              <CardTitle>User Info</CardTitle>
              {isPrivilegedUser && (
                <Dialog open={openEditModal} onOpenChange={setOpenEditModal}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="ml-auto">
                      <Pencil />
                      Edit
                    </Button>
                  </DialogTrigger>
                  <UserEditModal
                    user={selectedUser}
                    openEditModal={openEditModal}
                    setOpenEditModal={setOpenEditModal}
                  />
                </Dialog>
              )}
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
                <CardTitle>Business Unit</CardTitle>
                <CardDescription>{BusinessUnitEnum[selectedUser.businessUnit]}</CardDescription>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
