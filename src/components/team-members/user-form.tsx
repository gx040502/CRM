"use client";

import { createUser } from "@/app/actions/user";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldGroup } from "@/components/ui/field";
import { FormInput, FormPasswordInput, FormSelect } from "@/lib/form-utils";
import { UserCompany, UserRole } from "@/lib/types/prisma";
import { UserFormData, userSchema } from "@/schemas/user";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useTransition } from "react";
import { useForm } from "react-hook-form";

export default function UserForm() {
  const [isPending, startTransition] = useTransition();
  const form = useForm<UserFormData>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      username: "",
      email: "",
      role: UserRole.MEMBER,
      company: UserCompany.ASPL,
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = (data: UserFormData) => {
    startTransition(async () => {
      await createUser(data);
    });
  };

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <Card>
        <CardHeader>
          <CardTitle>User Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form id="user-form" onSubmit={form.handleSubmit(onSubmit)}>
            <FieldGroup>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <FormInput
                  form={form}
                  name="username"
                  label="Username*"
                  props={{ placeholder: "Enter username" }}
                />
                <FormInput
                  form={form}
                  name="email"
                  label="Email*"
                  props={{ placeholder: "example@company.com" }}
                />
                <FormSelect
                  form={form}
                  name="role"
                  label="Role*"
                  options={Object.values(UserRole)}
                  placeholder="Select Role"
                  selectLabel="Role"
                />
                <FormPasswordInput
                  form={form}
                  name="password"
                  label="Password*"
                  props={{ placeholder: "Enter password" }}
                />
                <FormSelect
                  form={form}
                  name="company"
                  label="Company*"
                  options={Object.values(UserCompany)}
                  placeholder="Select Company"
                  selectLabel="Company"
                />
                <FormPasswordInput
                  form={form}
                  name="confirmPassword"
                  label="Confirm Password*"
                  props={{ placeholder: "Re-enter password" }}
                />
              </div>
            </FieldGroup>
          </form>
        </CardContent>
        <CardFooter>
          <Field orientation="horizontal">
            <Button asChild variant="outline" disabled={isPending}>
              <Link href="/team-members">Cancel</Link>
            </Button>
            <Button type="submit" disabled={isPending} form="user-form">
              {isPending ? "Creating..." : "Create User"}
            </Button>
          </Field>
        </CardFooter>
      </Card>
    </div>
  );
}
