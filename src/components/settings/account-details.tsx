"use client";

import { UserCardStats, UserTableData, User as UserType } from "@/app/actions/users";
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
import { DealStatus } from "@/lib/types/prisma";
import { formatMYRCurrency } from "@/lib/utils";
import { ActiveStatusEnum, DealStatusEnum } from "@/types/enums/deal-status";
import { Pencil } from "lucide-react";
import { useState } from "react";
import AccountEditModal from "./account-edit-modal";
import ApiKeyModal from "./api-key-modal";
import PasswordEditModal from "./password-edit-form";

export default function AccountDetails({
  userInfo,
  geminiKey,
  numContacts,
  userDealList,
}: Readonly<{
  userInfo: UserType;
  geminiKey: string | null;
  numContacts: UserCardStats;
  userDealList: UserTableData;
}>) {
  const [openEditModal, setOpenEditModal] = useState(false);
  const [openPasswordModal, setOpenPasswordModal] = useState(false);
  const [openApiKeyModal, setOpenApiKeyModal] = useState(false);
  const dealList = userDealList.userDeals;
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
                  {numContacts.totalContacts}
                </CardTitle>
              </CardHeader>
              <CardFooter>
                <CardDescription>{numContacts.contactsThisMonth} added this month</CardDescription>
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
                  {formatMYRCurrency(userInfo.salesTarget)}
                </CardTitle>
              </CardHeader>
              <CardFooter>
                <CardDescription>Current: {formatMYRCurrency(totalSalesTargetAcc)}</CardDescription>
              </CardFooter>
            </Card>
            <Card>
              <CardHeader className="flex flex-col gap-2">
                <div className="flex w-full items-center justify-between">
                  <CardDescription>Total Value of Active Deals</CardDescription>
                  <HoverCard>
                    <HoverCardTrigger asChild>
                      <Badge className="h-5 min-w-5 shrink-0 cursor-pointer rounded-full px-1 font-mono tabular-nums">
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

                <CardTitle className="w-full text-2xl font-bold break-words whitespace-normal">
                  {formatMYRCurrency(totalActiveDealValue)}
                </CardTitle>
              </CardHeader>
            </Card>
          </div>
          <Card>
            <CardContent className="flex flex-row items-center">
              <div className="space-y-2">
                <CardTitle>Password</CardTitle>
                <CardDescription>Configured</CardDescription>
              </div>
              <Dialog open={openPasswordModal} onOpenChange={setOpenPasswordModal}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="ml-auto">
                    Change password
                  </Button>
                </DialogTrigger>
                <PasswordEditModal
                  user={userInfo}
                  openEditModal={openPasswordModal}
                  setOpenEditModal={setOpenPasswordModal}
                />
              </Dialog>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex flex-row items-center">
              <div className="space-y-2">
                <CardTitle>Gemini Key</CardTitle>
                <CardDescription>{geminiKey ? "Configured" : "Not configured"}</CardDescription>
              </div>
              <Dialog open={openApiKeyModal} onOpenChange={setOpenApiKeyModal}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="ml-auto">
                    Manage
                  </Button>
                </DialogTrigger>
                <ApiKeyModal
                  user={userInfo}
                  geminiKey={geminiKey}
                  openEditModal={openApiKeyModal}
                  setOpenEditModal={setOpenApiKeyModal}
                />
              </Dialog>
            </CardContent>
          </Card>
        </div>
        <div className="md:col-span-1">
          <Card>
            <CardHeader className="grid grid-cols-2 items-center">
              <CardTitle>User Info</CardTitle>
              <Dialog open={openEditModal} onOpenChange={setOpenEditModal}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="ml-auto">
                    <Pencil />
                    Edit
                  </Button>
                </DialogTrigger>
                <AccountEditModal
                  user={userInfo}
                  openEditModal={openEditModal}
                  setOpenEditModal={setOpenEditModal}
                />
              </Dialog>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="space-y-1">
                <CardTitle>Name</CardTitle>
                <CardDescription>{userInfo.username}</CardDescription>
              </div>
              <div className="space-y-1">
                <CardTitle>Email</CardTitle>
                <CardDescription>{userInfo.email}</CardDescription>
              </div>
              <div className="space-y-1">
                <CardTitle>Role</CardTitle>
                <CardDescription>{userInfo.role}</CardDescription>
              </div>
              <div className="space-y-1">
                <CardTitle>Business Unit</CardTitle>
                <CardDescription>{userInfo.businessUnit}</CardDescription>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
