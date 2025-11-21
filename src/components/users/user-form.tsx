"use client";

import { createUser } from "@/app/actions/users";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldGroup } from "@/components/ui/field";
import { Separator } from "@/components/ui/separator";
import { FormInput, FormPasswordInput, FormSelect } from "@/lib/form-utils";
import { BusinessUnit, UserRole } from "@/lib/types/prisma";
import { UserFormData, userSchema } from "@/schemas/user";
import { BusinessUnitEnum } from "@/types/enums/business-unit";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";

export default function UserForm({ user }: Readonly<{ user: { role: UserRole } }>) {
  const getAssignableRoles = () => {
    if (user.role === UserRole.ADMIN) {
      return UserRole; // Admin can assign all roles
    } else {
      return { MEMBER: UserRole.MEMBER, MANAGER: UserRole.MANAGER };
    }
  };
  const role = getAssignableRoles();

  const form = useForm<UserFormData>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      username: "",
      businessUnit: BusinessUnit.ASPL_AUTOMATION,
      email: "",
      role: UserRole.MEMBER,
      salesTarget: 0,
      password: "",
      confirmPassword: "",
    },
  });

  const selectedRole = useWatch({
    control: form.control,
    name: "role",
  });
  useEffect(() => {
    if (selectedRole === UserRole.ADMIN) {
      form.setValue("salesTarget", 0);
    }
  }, [selectedRole, form]);

  const onSubmit = async (data: UserFormData) => {
    const result = await createUser(data);
    if (result?.error) {
      form.setError("root", { type: "server", message: result.error });
    }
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
                  options={Object.values(role)}
                  placeholder="Select Role"
                  selectLabel="Role"
                />
                <FormSelect
                  form={form}
                  name="businessUnit"
                  label="Business Unit*"
                  options={Object.entries(BusinessUnitEnum).map(([key, value]) => ({
                    value: key,
                    label: value,
                  }))}
                  placeholder="Select Company"
                  selectLabel="Company"
                />
                <FormInput
                  form={form}
                  name="salesTarget"
                  label="Sales Target"
                  props={{
                    type: "number",
                    placeholder: "Enter sales target",
                    disabled: selectedRole === UserRole.ADMIN,
                  }}
                />
              </div>
              <Separator />
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <FormPasswordInput
                  form={form}
                  name="password"
                  label="Password*"
                  props={{ placeholder: "Enter password" }}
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
            <Button asChild variant="outline" disabled={form.formState.isSubmitting}>
              <Link href="/users">Cancel</Link>
            </Button>
            <Button type="submit" disabled={form.formState.isSubmitting} form="user-form">
              {form.formState.isSubmitting ? "Creating..." : "Create User"}
            </Button>
          </Field>
        </CardFooter>
      </Card>
    </div>
  );
}
