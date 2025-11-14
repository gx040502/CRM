"use client";

import { updateGemini, updateUser } from "@/app/actions/settings";
import { UserWithPassword } from "@/app/actions/users";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldGroup } from "@/components/ui/field";
import { FormInput, FormPasswordInput, FormSelect } from "@/lib/form-utils";
import {
  ApiKeyFormData,
  ChangePasswordFormData,
  changePasswordSchema,
  geminiKeySchema,
  UserInfoFormData,
  userInfoSchema,
} from "@/schemas/settings";
import { UserCompany as UserCompanyEnum } from "@/types/enums/user-company";
import { zodResolver } from "@hookform/resolvers/zod";
import { Edit, KeyRound, User } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

export default function Settings({ user }: Readonly<{ user: UserWithPassword }>) {
  const [editableFields, setEditableFields] = useState({
    username: false,
    email: false,
    company: false,
  });
  const form = useForm<UserInfoFormData>({
    resolver: zodResolver(userInfoSchema),
    defaultValues: {
      username: user.username,
      email: user.email,
      company: user.company,
    },
  });

  const passForm = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      oldPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const apiForm = useForm<ApiKeyFormData>({
    resolver: zodResolver(geminiKeySchema),
    defaultValues: {
      geminiKey: "",
    },
  });

  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);

  const onSubmit = async (data: UserInfoFormData) => {
    const result = await updateUser(data);
    if (!result.success) {
      form.setError("root", { type: "server", message: result.error });
    }
  };

  const onPassSubmit = async (data: ChangePasswordFormData) => {
    try {
      const res = await fetch("/api/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (!res.ok && result.fieldErrors) {
        if (result.fieldErrors.oldPassword) {
          passForm.setError("oldPassword", {
            type: "manual",
            message: result.fieldErrors.oldPassword,
          });
        }
        return;
      }

      alert("Password updated successfully!");
      setIsPasswordDialogOpen(false);
      passForm.reset();
    } catch (error) {
      console.error(error);
      alert("Something went wrong.");
    }
  };

  const onAPISubmit = async (data: ApiKeyFormData) => {
    const result = await updateGemini(data);
    if (!result.success) {
      form.setError("root", { type: "server", message: result.error });
    }
  };

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <Card>
        <CardHeader className="relative flex flex-col items-center space-y-3">
          <div className="absolute top-4 right-4">
            <AlertDialog open={isPasswordDialogOpen} onOpenChange={setIsPasswordDialogOpen}>
              <AlertDialogTrigger asChild>
                <Button variant="outline" size="sm" className="flex items-center gap-1">
                  <KeyRound className="h-4 w-4" />
                  <span className="hidden sm:inline">Update Password</span>
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="sm:max-w-[400px]">
                <AlertDialogHeader>
                  <AlertDialogTitle>Update Password</AlertDialogTitle>
                  <AlertDialogDescription>
                    Enter your old and new password, then click “Save changes”.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <form onSubmit={passForm.handleSubmit(onPassSubmit)} className="space-y-2 p-2">
                  <FormPasswordInput form={passForm} name="oldPassword" label="Old Password" />
                  <FormPasswordInput form={passForm} name="newPassword" label="New Password" />
                  <FormPasswordInput
                    form={passForm}
                    name="confirmPassword"
                    label="Confirm New Password"
                  />
                  <AlertDialogFooter className="mt-2 flex justify-end gap-2">
                    <Button type="submit" disabled={passForm.formState.isSubmitting}>
                      {passForm.formState.isSubmitting ? "Saving..." : "Save Changes"}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setIsPasswordDialogOpen(false);
                        passForm.reset();
                      }}
                    >
                      Cancel
                    </Button>
                  </AlertDialogFooter>
                </form>
              </AlertDialogContent>
            </AlertDialog>
          </div>
          <Avatar className="h-20 w-20">
            <AvatarFallback>
              <User className="h-8 w-8" />
            </AvatarFallback>
          </Avatar>
          <CardTitle className="text-xl font-semibold">{user.username}</CardTitle>
          <Badge variant="secondary">{user.role}</Badge>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FieldGroup>
              <FormInput
                form={form}
                name="username"
                label="Username"
                readOnly={!editableFields.username}
                icon={Edit}
                onIconClick={() => setEditableFields((prev) => ({ ...prev, username: true }))}
              />
              <FormInput
                form={form}
                name="email"
                label="Email"
                readOnly={!editableFields.email}
                icon={Edit}
                onIconClick={() => setEditableFields((prev) => ({ ...prev, email: true }))}
              />
              <FormSelect
                form={form}
                name="company"
                label="Company"
                options={Object.entries(UserCompanyEnum).map(([key, value]) => ({
                  value: key,
                  label: value,
                }))}
              />
            </FieldGroup>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? "Saving..." : "Save Changes"}
            </Button>
          </form>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Gemini API Key</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={apiForm.handleSubmit(onAPISubmit)} className="space-y-4">
            <FieldGroup>
              <FormPasswordInput
                form={apiForm}
                name="geminiKey"
                label="Gemini API Key"
                props={{
                  placeholder: "sk-xxxxxxxxxxxxxxxx",
                }}
              />
            </FieldGroup>
            <Button type="submit" disabled={apiForm.formState.isSubmitting}>
              {apiForm.formState.isSubmitting ? "Saving..." : "Save API Key"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
