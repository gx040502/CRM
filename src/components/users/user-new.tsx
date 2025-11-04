"use client";

import { createUser } from "@/app/actions/user";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldContent, FieldError, FieldLabel, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { UserCompany, UserRole } from "@/lib/types/prisma";
import { UserFormData, userSchema } from "@/schemas/user";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useTransition } from "react";
import { useForm } from "react-hook-form";

export default function UserNew() {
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
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <FieldSet>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="username">Username*</FieldLabel>
                  <FieldContent>
                    <Input
                      id="username"
                      {...form.register("username")}
                      placeholder="Enter username"
                    />
                    <FieldError>{form.formState.errors.username?.message}</FieldError>
                  </FieldContent>
                </Field>
                <Field>
                  <FieldLabel htmlFor="email">Email*</FieldLabel>
                  <FieldContent>
                    <Input id="email" {...form.register("email")} placeholder="example@gmail.com" />
                    <FieldError>{form.formState.errors.email?.message}</FieldError>
                  </FieldContent>
                </Field>
                <Field>
                  <FieldLabel htmlFor="role">Role*</FieldLabel>
                  <FieldContent>
                    <Select
                      value={form.watch("role")}
                      onValueChange={(val) => form.setValue("role", val as UserRole)}
                    >
                      <SelectTrigger id="role" className="w-full">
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
                    <FieldError>{form.formState.errors.role?.message}</FieldError>
                  </FieldContent>
                </Field>

                <Field>
                  <FieldLabel htmlFor="password">Password*</FieldLabel>
                  <FieldContent>
                    <Input
                      id="password"
                      type="password"
                      {...form.register("password")}
                      placeholder="••••••••"
                    />
                    <FieldError>{form.formState.errors.password?.message}</FieldError>
                  </FieldContent>
                </Field>
                <Field>
                  <FieldLabel htmlFor="company">Company*</FieldLabel>
                  <FieldContent>
                    <Select
                      value={form.watch("company")}
                      onValueChange={(val) => form.setValue("company", val as UserCompany)}
                    >
                      <SelectTrigger id="company" className="w-full">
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
                    <FieldError>{form.formState.errors.company?.message}</FieldError>
                  </FieldContent>
                </Field>
                <Field>
                  <FieldLabel htmlFor="confirmPassword">Confirm Password*</FieldLabel>
                  <FieldContent>
                    <Input
                      id="confirmPassword"
                      type="password"
                      {...form.register("confirmPassword")}
                      placeholder="xxxxxxxx"
                    />
                    <FieldError>{form.formState.errors.confirmPassword?.message}</FieldError>
                  </FieldContent>
                </Field>
              </div>

              <div className="mt-4 flex gap-3">
                <Button type="submit" disabled={isPending}>
                  {isPending ? "Creating..." : "Create User"}
                </Button>
                <Button asChild variant="outline" disabled={isPending}>
                  <Link href="/users">Cancel</Link>
                </Button>
              </div>
            </FieldSet>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
