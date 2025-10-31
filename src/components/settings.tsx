"use client";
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
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { changePasswordSchema, userInfoSchema } from "@/schemas/settings-schema";
import { UserCompany } from "@prisma/client";
import { Check, KeyRound, Pencil, User, X } from "lucide-react";
import { useState } from "react";

interface UserProps {
  user: {
    id: string;
    username: string;
    email: string;
    role: string;
    company: string;
  };
}

export default function Settings({ user }: Readonly<UserProps>) {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState<{
    oldPassword?: string;
    newPassword?: string;
  }>({});
  const [userErrors, setUserErrors] = useState<{
    username?: string;
    email?: string;
    company?: string;
  }>({});

  const [editableUser, setEditableUser] = useState(user);
  const [editingField, setEditingField] = useState<null | "username" | "email" | "company">(null);
  const [tempValue, setTempValue] = useState("");

  const handleChangePassword = () => {
    const result = changePasswordSchema.safeParse({ oldPassword, newPassword });

    if (!result.success) {
      const newErrors: { oldPassword?: string; newPassword?: string } = {};
      result.error.issues.forEach((issue) => {
        const field = issue.path[0] as keyof typeof newErrors;
        newErrors[field] = issue.message;
      });
      setPasswordErrors(newErrors);
      return;
    }

    setPasswordErrors({});
    alert("Password changed successfully (demo).");

    setOldPassword("");
    setNewPassword("");
    setIsPasswordDialogOpen(false);
  };

  const handleSaveApiKey = () => {
    alert("Gemini API Key saved (demo).");
  };

  const handleEditClick = (field: "username" | "email" | "company") => {
    setEditingField(field);
    setTempValue(editableUser[field]);
  };

  const handleSaveEdit = () => {
    if (!editingField) return;

    const result = userInfoSchema.safeParse({
      username: editingField === "username" ? tempValue : editableUser.username,
      email: editingField === "email" ? tempValue : editableUser.email,
      company: editingField === "company" ? tempValue : editableUser.company,
    });

    if (!result.success) {
      const newErrors: { username?: string; email?: string; company?: string } = {};
      result.error.issues.forEach((issue) => {
        const field = issue.path[0] as keyof typeof newErrors;
        newErrors[field] = issue.message;
      });
      setUserErrors(newErrors);
      return;
    }

    setUserErrors({});
    setEditableUser({ ...editableUser, [editingField]: tempValue });
    setEditingField(null);
    alert(`${editingField} updated successfully!`);
  };

  const handleCancelEdit = () => {
    setEditingField(null);
    setTempValue("");
    setUserErrors({});
  };

  return (
    <div className="space-y-6 p-6">
      <Card className="relative mx-auto max-w-lg rounded-2xl shadow-md">
        <CardHeader className="relative flex flex-col items-center space-y-3">
          <div className="absolute top-4 right-4">
            <AlertDialog open={isPasswordDialogOpen} onOpenChange={setIsPasswordDialogOpen}>
              <AlertDialogTrigger asChild>
                <Button variant="outline" size="sm" className="flex items-center gap-1">
                  <KeyRound className="h-4 w-4" />
                  <span className="hidden sm:inline">Update Password</span>
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="sm:max-w-[500px]">
                <AlertDialogHeader>
                  <AlertDialogTitle>Update Password</AlertDialogTitle>
                  <AlertDialogDescription>
                    Enter your old and new password, then click “Save changes”.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <div className="space-y-1">
                  <Label htmlFor="old-password">Old Password</Label>
                  <Input
                    id="old-password"
                    type="password"
                    placeholder="Enter your old password"
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                  />
                  {passwordErrors.oldPassword && (
                    <p className="text-sm text-red-500">{passwordErrors.oldPassword}</p>
                  )}
                </div>
                <div className="space-y-1">
                  <Label htmlFor="new-password">New Password</Label>
                  <Input
                    id="new-password"
                    type="password"
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                  {passwordErrors.newPassword && (
                    <p className="text-sm text-red-500">{passwordErrors.newPassword}</p>
                  )}
                </div>
                <AlertDialogFooter>
                  <Button onClick={handleChangePassword}>Save changes</Button>
                  <Button variant="outline" onClick={() => setIsPasswordDialogOpen(false)}>
                    Cancel
                  </Button>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
          <Avatar className="h-20 w-20">
            <AvatarFallback>
              <User className="h-8 w-8" />
            </AvatarFallback>
          </Avatar>
          <CardTitle className="text-xl font-semibold">{editableUser.username}</CardTitle>
          <Badge variant="secondary">{editableUser.role}</Badge>
        </CardHeader>
        <Separator className="my-2" />
        <CardContent className="space-y-4">
          {(["username", "email", "company"] as const).map((field) => (
            <div key={field} className="flex items-center justify-between text-sm">
              <div className="flex flex-col">
                <span className="text-muted-foreground font-medium capitalize">{field}:</span>
                {editingField === field ? (
                  field === "company" ? (
                    <>
                      <Select onValueChange={(val) => setTempValue(val)} defaultValue={tempValue}>
                        <SelectTrigger className="mt-1 w-48">
                          <SelectValue placeholder="Select company" />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.values(UserCompany).map((company) => (
                            <SelectItem key={company} value={company}>
                              {company}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {userErrors.company && (
                        <p className="mt-1 text-xs text-red-500">{userErrors.company}</p>
                      )}
                    </>
                  ) : (
                    <>
                      <Input
                        type="text"
                        value={tempValue}
                        onChange={(e) => setTempValue(e.target.value)}
                        className={`mt-1 w-48 ${userErrors[field] ? "border-red-500" : ""}`}
                      />
                      {userErrors[field] && (
                        <p className="mt-1 text-xs text-red-500">{userErrors[field]}</p>
                      )}
                    </>
                  )
                ) : (
                  <span>{editableUser[field]}</span>
                )}
              </div>
              {editingField === field ? (
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleSaveEdit}
                    className="text-green-600"
                  >
                    <Check className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleCancelEdit}
                    className="text-red-600"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <Button variant="ghost" size="icon" onClick={() => handleEditClick(field)}>
                  <Pencil className="text-muted-foreground h-4 w-4" />
                </Button>
              )}
            </div>
          ))}
        </CardContent>
      </Card>
      <Card className="mx-auto max-w-lg rounded-2xl shadow-md">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Gemini API Key</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="api-key">Enter Gemini API Key</Label>
            <Input
              id="api-key"
              type="password"
              placeholder="sk-xxxxxxxxxxxxxxxx"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
            />
          </div>
        </CardContent>
        <CardFooter className="flex justify-end">
          <Button onClick={handleSaveApiKey}>Save API Key</Button>
        </CardFooter>
      </Card>
    </div>
  );
}
