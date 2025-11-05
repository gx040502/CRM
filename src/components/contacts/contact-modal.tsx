"use client";

import { createCompany } from "@/app/actions/companies";
import {
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { FieldSet } from "@/components/ui/field";
import { FormInput, FormTextarea } from "@/lib/form-utils";
import { CompanyFormData, companySchema } from "@/schemas/company";
import { CompanyDetails } from "@/types/ocr";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";

export function ContactModal({
  companyDetails,
  onCompanyCreated,
}: Readonly<{
  companyDetails?: CompanyDetails;
  onCompanyCreated?: (company: { id: number; name: string }) => void;
}>) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const form = useForm<CompanyFormData>({
    resolver: zodResolver(companySchema),
    defaultValues: {
      name: companyDetails?.name ?? "",
      registrationNumber: companyDetails?.registrationNumber ?? "",
      industry: companyDetails?.industry ?? "",
      website: companyDetails?.website ?? "",
      address: companyDetails?.address ?? "",
    },
  });

  const onSubmit = (data: CompanyFormData) => {
    startTransition(async () => {
      const result = await createCompany(data, { noRedirect: true });
      if (result.error) {
        setError(result.error);
      } else if (result.success && result.company) {
        onCompanyCreated?.(result.company);
      }
    });
  };

  return (
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Create company details</AlertDialogTitle>
        <form onSubmit={form.handleSubmit(onSubmit)} className="mt-4">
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
            {error && (
              <div className="bg-destructive/10 text-destructive rounded-md p-3 text-sm">
                {error}
              </div>
            )}
            <div className="mt-4 flex gap-3">
              <Button type="submit" disabled={isPending}>
                {isPending ? "Creating..." : "Create Company"}
              </Button>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
            </div>
          </FieldSet>
        </form>
      </AlertDialogHeader>
    </AlertDialogContent>
  );
}
