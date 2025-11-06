"use client";

import { createDeal } from "@/app/actions/deals";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldLabel, FieldSet } from "@/components/ui/field";
import { FormCombobox, FormInput, FormSelect } from "@/lib/form-utils";
import { AddDealFormData, addDealSchema } from "@/schemas/deal";
import { zodResolver } from "@hookform/resolvers/zod";
import { ContactStatus } from "@prisma/client";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { Button } from "../ui/button";
import Link from "next/link";


export default function AddDealPage({ user, contactOptions }: Readonly<{ user:any,contactOptions:{ value: string; label: string }[] }>) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const form = useForm<AddDealFormData>({
    resolver: zodResolver(addDealSchema),
    defaultValues: {
      name: "",
      stage: ContactStatus.NEW,
      expectedValue: "",
      actualValue: "",
      closeDate: "",
      userId: user.id,
      contactId: "",
    },
  });

  const onSubmit = (data: AddDealFormData) => {
    startTransition(async () => {
      const res = await createDeal(data);
      if (res?.error) {
        // simple feedback for now; you can wire this into form errors if you want
        alert(res.error);
        return;
      }
      if (res?.id) {
        router.push(`/deals/${res.id}`);
      }
    });
  };

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-semibold">Add New Deal</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <FieldSet>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                              <FormInput
                                form={form}
                                name="name"
                                label="Deal Name*"
                                props={{ placeholder: "Enter deal name" }}
                              />
                              <FormCombobox
                                form={form}
                                name="contactId"
                                label="Contact*"
                                options={contactOptions}
                                placeholder="Select contact"
                                searchPlaceholder="Search contacts..."
                                emptyText="No contact found"
                              />
                              <FormSelect
                                form={form}
                                name="stage"
                                label="Stage*"
                                options={Object.values(ContactStatus)}
                                placeholder="Select stage"
                                selectLabel="Search stages..."
                              />
                              <FormInput
                                form={form}
                                name="expectedValue"
                                label="Expected Value*"
                                props={{ placeholder: "Enter expected value" }}
                              />
                              <FormInput
                                form={form}
                                name="actualValue"
                                label="Actual Value*"
                                props={{ placeholder: "Enter actual value" }}
                              />
                              <FormInput
                                form={form}
                                name="closeDate"
                                label="Closed Date*"
                                props={{ type: "date" }}
                              />
                              <div className="mt-4 flex gap-3">
                              <Button type="submit" disabled={isPending}>
                                {isPending ? "Creating..." : "Create Deal"}
                              </Button>
                              <Button asChild variant="outline" disabled={isPending}>
                                <Link href="/pipeline">Cancel</Link>
                              </Button>
                            </div>
              </div>
              </FieldSet>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}