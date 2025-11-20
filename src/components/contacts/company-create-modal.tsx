"use client";

import { createCompany } from "@/app/actions/companies";
import { Alert, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FieldGroup } from "@/components/ui/field";
import { FormInput, FormTextarea } from "@/lib/form-utils";
import { CompanyFormData, companySchema } from "@/schemas/company";
import { OCRCompany } from "@/types/ocr-company";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert } from "lucide-react";
import { useForm } from "react-hook-form";

export default function CompanyCreateModal({
  companyDetails,
  onCompanyCreated,
  setOpenCompanyModal,
}: Readonly<{
  companyDetails?: OCRCompany;
  onCompanyCreated?: (company: { id: number; name: string }) => void;
  setOpenCompanyModal: (open: boolean) => void;
}>) {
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

  const onSubmit = async (data: CompanyFormData) => {
    const result = await createCompany(data, { noRedirect: true });
    if (result.error) {
      form.setError("root", { type: "server", message: result.error });
    } else if (result.company && onCompanyCreated) {
      onCompanyCreated({ id: result.company.id, name: result.company.name });
      setOpenCompanyModal(false);
    }
  };

  return (
    <form id="company-form" onSubmit={form.handleSubmit(onSubmit)} className="mt-4">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create company</DialogTitle>
          <DialogDescription>Add your company details details here.</DialogDescription>
          <FieldGroup>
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
            {form.formState.errors.root?.message && (
              <Alert variant="destructive">
                <CircleAlert />
                <AlertTitle>{form.formState.errors.root.message}</AlertTitle>
              </Alert>
            )}
          </FieldGroup>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" disabled={form.formState.isSubmitting}>
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" form="company-form" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? "Creating..." : "Create Company"}
            </Button>
          </DialogFooter>
        </DialogHeader>
      </DialogContent>
    </form>
  );
}
