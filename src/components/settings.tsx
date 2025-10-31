"use client";
import { userInfoSchema, changePasswordSchema } from "@/schemas/settings-schema";
import { useState } from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { User, KeyRound, Pencil, X, Check } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface UserProps {
  user: {
    id: string;
    username: string;
    email: string;
    role: string;
    company: string;
  };
}

export default function Settings({ user }: UserProps) {
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState<{ 
    oldPassword?: string; 
    newPassword?: string 
  }>({});

  const [userErrors, setUserErrors] = useState<{ 
    username?: string; 
    email?: string; 
    company?: string 
  }>({});

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [apiKey, setApiKey] = useState("");

  // Editable user info
  const [editableUser, setEditableUser] = useState(user);
  const [editingField, setEditingField] = useState<
    null | "username" | "email" | "company"
  >(null);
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
      return; // ❌ stop here, do not close dialog
    }

    // ✅ Valid
    setPasswordErrors({});
    alert("Password changed successfully (demo).");

    // Reset form and close dialog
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

  // Validate only if username or email or company
  const result = userInfoSchema.safeParse({
    username:
      editingField === "username" ? tempValue : editableUser.username,
    email: editingField === "email" ? tempValue : editableUser.email,
    company: editingField === "company" ? tempValue : editableUser.company,
  });

  if (!result.success) {
    // Map Zod issues to fields
    const newErrors: { username?: string; email?: string; company?: string } = {};
    result.error.issues.forEach((issue) => {
      const field = issue.path[0] as keyof typeof newErrors;
      newErrors[field] = issue.message;
    });
    setUserErrors(newErrors);
    return;
  }

  // If valid, clear errors and update user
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
    <div className="p-6 space-y-6">
      {/* ----- USER PROFILE CARD ----- */}
      <Card className="relative max-w-lg mx-auto shadow-md rounded-2xl">
        <CardHeader className="flex flex-col items-center space-y-3 relative">
          {/* --- Update Password Button (Top-Right Corner) --- */}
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
                    <p className="text-red-500 text-sm">{passwordErrors.oldPassword}</p>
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
                    <p className="text-red-500 text-sm">{passwordErrors.newPassword}</p>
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

          {/* --- Avatar & Info --- */}
          <Avatar className="w-20 h-20">
            <AvatarFallback>
              <User className="h-8 w-8" />
            </AvatarFallback>
          </Avatar>
          <CardTitle className="text-xl font-semibold">
            {editableUser.username}
          </CardTitle>
          <Badge variant="secondary">{editableUser.role}</Badge>
        </CardHeader>

        <Separator className="my-2" />

        {/* --- Editable User Info Section --- */}
        <CardContent className="space-y-4">
          {(["username", "email", "company"] as const).map((field) => (
              <div
                key={field}
                className="flex justify-between items-center text-sm"
              >
                <div className="flex flex-col">
                  <span className="font-medium text-muted-foreground capitalize">
                    {field}:
                  </span>

                  {/* Show Input / Dropdown if editing */}
                  {editingField === field ? (
                  field === "company" ? (
                    <>
                      <Select
                        onValueChange={(val) => setTempValue(val)}
                        defaultValue={tempValue}
                      >
                        <SelectTrigger className="mt-1 w-48">
                          <SelectValue placeholder="Select company" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="ASPL">ASPL</SelectItem>
                          <SelectItem value="PixeVision">PixeVision</SelectItem>
                          <SelectItem value="ASPL OpenRE">ASPL OpenRE</SelectItem>
                        </SelectContent>
                      </Select>
                      {userErrors.company && (
                        <p className="text-red-500 text-xs mt-1">{userErrors.company}</p>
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
                        <p className="text-red-500 text-xs mt-1">{userErrors[field]}</p>
                      )}
                    </>
                  )
                ) : (
                  <span>{editableUser[field]}</span>
                )}

                </div>

                {/* Right side buttons */}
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
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleEditClick(field)}
                  >
                    <Pencil className="h-4 w-4 text-muted-foreground" />
                  </Button>
                )}
              </div>
            )
          )}
        </CardContent>
      </Card>

      {/* ----- GEMINI API KEY CARD ----- */}
      <Card className="max-w-lg mx-auto shadow-md rounded-2xl">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">
            Gemini API Key
          </CardTitle>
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
