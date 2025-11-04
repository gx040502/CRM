"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createUser } from "@/app/actions/add-user";
import { UserRole, UserCompany } from "@prisma/client";

export default function AddUserPage() {
  const router = useRouter();
  const [form, setForm] = useState({
  username: "",
  email: "",
  role: UserRole.MEMBER,  
  company: UserCompany.ASPL, 
  password: "",
  confirmPassword: "",
});

  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [loading, setLoading] = useState(false);
  const handleChange = (key: string, value: string) => {
  // Update the form data
  setForm((prev) => ({ ...prev, [key]: value }));

  // If there's already an error for this field, check if it can be cleared
  if (errors[key]) {
    let isValid = false;

    switch (key) {
      case "username":
        isValid = !!value.trim();
        break;
      case "email":
        isValid = /^\S+@\S+\.\S+$/.test(value);
        break;
      case "role":
      case "company":
        isValid = !!value;
        break;
      case "password":
        isValid = value.length >= 8;
        break;
      case "confirmPassword":
        isValid = value === form.password;
        break;
    }

    // If the field is now valid, clear its error
    if (isValid) {
      setErrors((prev) => {
        const updated = { ...prev };
        delete updated[key];
        return updated;
      });
    }
  }
};

  const handleCreate = async () => {
    setLoading(true);
    setErrors({});
    const res = await createUser(form);
    if (res.error) {
      const formatted: Record<string, string> = {};
      const errObj = res.error as Record<string, string[]>;
      for (const key in errObj) {
        formatted[key] = errObj[key]?.[0] || "Invalid";
      }
      setErrors(formatted);
      setLoading(false);
      return;
    }
    alert("✅ User added successfully!");
    router.push("/users");
    setLoading(false);
  };

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <Card >
        <CardHeader>
          <CardTitle className="text-2xl font-semibold">Add New User</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <Field>
            <FieldLabel>Username*</FieldLabel>
            <Input
              placeholder="Username"
              value={form.username}
              onChange={(e) => handleChange("username", e.target.value)}
            />
            {errors.username && <p className="text-red-500 text-sm">{errors.username}</p>}
          </Field>
          <Field>
            <FieldLabel>Email*</FieldLabel>
            <Input
              placeholder="exp@gmail.com"
              type="email"
              value={form.email}
              onChange={(e) => handleChange("email", e.target.value)}
            />
            {errors.email && <p className="text-red-500 text-sm">{errors.email}</p>}
          </Field>
        <Field>
        <FieldLabel>Role*</FieldLabel>
        <Select value={form.role} onValueChange={(val) => handleChange("role", val)}>
            <SelectTrigger>
            <SelectValue placeholder="Select Role" />
            </SelectTrigger>
            <SelectContent>
            <SelectGroup>
                <SelectLabel>Role</SelectLabel>
                {Object.values(UserRole).map((role) => (
                <SelectItem key={role} value={role}>
                    {role}
                </SelectItem>
                ))}
            </SelectGroup>
            </SelectContent>
        </Select>
        {errors.role && <p className="text-red-500 text-sm">{errors.role}</p>}
        </Field>
        <Field>
        <FieldLabel>Company*</FieldLabel>
        <Select value={form.company} onValueChange={(val) => handleChange("company", val)}>
            <SelectTrigger>
            <SelectValue placeholder="Select Company" />
            </SelectTrigger>
            <SelectContent>
            <SelectGroup>
                <SelectLabel>Company</SelectLabel>
                {Object.values(UserCompany).map((company) => (
                <SelectItem key={company} value={company}>
                    {company}
                </SelectItem>
                ))}
            </SelectGroup>
            </SelectContent>
        </Select>
        {errors.company && <p className="text-red-500 text-sm">{errors.company}</p>}
        </Field>
          <Field>
            <FieldLabel>Password*</FieldLabel>
            <Input
              placeholder="xxxxxxxx"
              type="password"
              value={form.password}
              onChange={(e) => handleChange("password", e.target.value)}
            />
            {errors.password && <p className="text-red-500 text-sm">{errors.password}</p>}
          </Field>
          <Field>
            <FieldLabel>Confirm Password*</FieldLabel>
            <Input
              placeholder="xxxxxxxx"
              type="password"
              value={form.confirmPassword}
              onChange={(e) => handleChange("confirmPassword", e.target.value)}
            />
            {errors.confirmPassword && (
              <p className="text-red-500 text-sm">{errors.confirmPassword}</p>
            )}
          </Field>
          <div className="flex justify-end gap-3">
            <Button onClick={handleCreate} disabled={loading}>
              {loading ? "Creating..." : "Create User"}
            </Button>
            <Button variant="outline" onClick={() => router.push("/users")}>
              Cancel
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
