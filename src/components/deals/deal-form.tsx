"use client";

import { createDeal } from "@/app/actions/deals";
import { Alert, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldGroup } from "@/components/ui/field";
import { SessionUser } from "@/lib/auth";
import { FormCombobox, FormDate, FormInput, FormSelect } from "@/lib/form-utils";
import { DealStatus } from "@/lib/types/prisma";
import { DealFormData, dealSchema } from "@/schemas/deal";
import { DealStatusEnum } from "@/types/enums/deal-status";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert } from "lucide-react";
import Link from "next/link";
import { useForm } from "react-hook-form";

export default function DealForm({
  contactList,
  userList,
  user,
}: Readonly<{
  contactList: { value: number; label: string }[];
  userList: { value: string; label: string }[];
  user: SessionUser;
}>) {
  const form = useForm<DealFormData>({
    resolver: zodResolver(dealSchema),
    defaultValues: {
      name: "",
      stage: DealStatus.NEW,
      expectedValue: undefined,
      actualValue: undefined,
      closeDate: undefined,
      contactId: undefined,
      ownerId: user.id,
    },
  });

  const onSubmit = async (data: DealFormData) => {
    const result = await createDeal(data);
    if (result?.error) {
      form.setError("root", { type: "server", message: result.error });
    }
  };

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-semibold">Add New Deal</CardTitle>
        </CardHeader>
        <CardContent>
          <form id="deal-form" onSubmit={form.handleSubmit(onSubmit)}>
            <FieldGroup>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <FormCombobox
                  form={form}
                  name="contactId"
                  label="Contact*"
                  options={contactList}
                  placeholder="Select contact"
                  searchPlaceholder="Search contacts..."
                  emptyText="No contact found"
                />
                <FormDate
                  form={form}
                  name="closeDate"
                  label="Close Date*"
                  placeholder="Select a close date"
                  disablePast={true}
                />
                <FormInput
                  form={form}
                  name="name"
                  label="Name*"
                  props={{ placeholder: "Enter deal name" }}
                />
                <FormSelect
                  form={form}
                  name="stage"
                  label="Stage*"
                  options={Object.entries(DealStatusEnum).map(([key, value]) => ({
                    value: key,
                    label: value,
                  }))}
                  placeholder="Select stage"
                />

                <FormInput
                  form={form}
                  name="expectedValue"
                  label="Expected Value*"
                  props={{ type: "number", placeholder: "Enter expected value " }}
                />
                <FormInput
                  form={form}
                  name="actualValue"
                  label="Actual Value"
                  props={{ type: "number", placeholder: "Enter actual value" }}
                />

                {form.formState.errors.root?.message && (
                  <Alert variant="destructive">
                    <CircleAlert />
                    <AlertTitle>{form.formState.errors.root.message}</AlertTitle>
                  </Alert>
                )}
              </div>
            </FieldGroup>
          </form>
        </CardContent>
        <CardContent>
          <Alert variant="destructive">
            <CircleAlert />
            <AlertTitle>Deals cannot be edited or deleted once created.</AlertTitle>
          </Alert>
        </CardContent>
        <CardFooter>
          <Field orientation="horizontal">
            <Button asChild variant="outline" disabled={form.formState.isSubmitting}>
              <Link href="/deals">Cancel</Link>
            </Button>
            <Button type="submit" disabled={form.formState.isSubmitting} form="deal-form">
              {form.formState.isSubmitting ? "Creating..." : "Create Deal"}
            </Button>
          </Field>
        </CardFooter>
      </Card>
    </div>
  );
}
