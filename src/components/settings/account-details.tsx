"use client";

import { User as UserType } from "@/app/actions/users";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { Pencil } from "lucide-react";
import { useState } from "react";
import AccountEditModal from "./account-edit-modal";
import ApiKeyModal from "./api-key-modal";
import PasswordEditModal from "./password-edit-form";

export default function AccountDetails({
  user,
  geminiKey,
}: Readonly<{ user: UserType; geminiKey: string | null }>) {
  const [openEditModal, setOpenEditModal] = useState(false);
  const [openPasswordModal, setOpenPasswordModal] = useState(false);
  const [openApiKeyModal, setOpenApiKeyModal] = useState(false);

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="flex flex-col gap-4 lg:col-span-2">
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
                  user={user}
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
                  user={user}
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
                  user={user}
                  openEditModal={openEditModal}
                  setOpenEditModal={setOpenEditModal}
                />
              </Dialog>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="space-y-1">
                <CardTitle>Name</CardTitle>
                <CardDescription>{user.username}</CardDescription>
              </div>
              <div className="space-y-1">
                <CardTitle>Email</CardTitle>
                <CardDescription>{user.email}</CardDescription>
              </div>
              <div className="space-y-1">
                <CardTitle>Role</CardTitle>
                <CardDescription>{user.role}</CardDescription>
              </div>
              <div className="space-y-1">
                <CardTitle>Company</CardTitle>
                <CardDescription>{user.company}</CardDescription>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
