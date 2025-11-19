"use client";

import { UserCardStats, UserTableData, User as UserType } from "@/app/actions/users";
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
import { formatMYRCurrency } from "@/lib/utils";
import { ActiveStatusEnum } from "@/types/enums/deal-status";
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

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="flex flex-col gap-4 lg:col-span-2">
          <div className="grid gap-4 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardDescription>Total Contacts Added</CardDescription>
                <CardTitle className="text-2xl font-bold">{numContacts.totalContacts}</CardTitle>
              </CardHeader>
              <CardFooter>
                <CardDescription>{numContacts.contactsThisMonth} added this month</CardDescription>
              </CardFooter>
            </Card>
            <Card>
              <CardHeader>
                <CardDescription>Sales Target</CardDescription>
                <CardTitle className="text-2xl font-bold">50000</CardTitle>
              </CardHeader>
              <CardFooter>
                <CardDescription></CardDescription>
              </CardFooter>
            </Card>
            <Card>
              <CardHeader>
                <CardDescription>Total Active Deals Value</CardDescription>
                <CardTitle className="text-2xl font-bold">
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
        <div className="lg:col-span-1">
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
