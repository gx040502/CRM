"use client";

import { createCompany } from "@/app/actions/companies";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldSet } from "@/components/ui/field";
import { FormInput, FormTextarea } from "@/lib/form-utils";
import { CompanyFormData, companySchema } from "@/schemas/company"; // your Zod schema for company
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { Button } from "../ui/button";

export default function CompanyNew() {
  const [isPending, startTransition] = useTransition();
  const form = useForm<CompanyFormData>({
    resolver: zodResolver(companySchema),
    defaultValues: {
      name: "",
      registrationNumber: "",
      industry: "",
      website: "",
      address: "",
    },
  });

  const onSubmit = (data: CompanyFormData) => {
    startTransition(async () => {
      await createCompany(data);
    });
  };

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <Card>
        <CardHeader>
          <CardTitle>Company Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <FieldSet>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <FormInput
                  form={form}
                  name="name"
                  label="Company Name*"
                  props={{ placeholder: "Enter company name" }}
                />
                <FormInput
                  form={form}
                  name="registrationNumber"
                  label="Registration Number*"
                  props={{
                    placeholder: "e.g. 12345678",
                  }}
                />
                <FormInput
                  form={form}
                  name="industry"
                  label="Industry*"
                  props={{
                    placeholder: "e.g. Technology, Finance, Healthcare",
                  }}
                />
                <FormInput
                  form={form}
                  name="website"
                  label="Website"
                  props={{ placeholder: "https://example.com" }}
                />
              </div>
              <FormTextarea
                form={form}
                name="address"
                label="Address"
                props={{
                  placeholder: "Enter full company address",
                }}
              />
              <div className="mt-4 flex gap-3">
                <Button type="submit" disabled={isPending}>
                  {isPending ? "Creating..." : "Create Company"}
                </Button>
                <Button asChild variant="outline" disabled={isPending}>
                  <Link href="/companies">Cancel</Link>
                </Button>
              </div>
            </FieldSet>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
