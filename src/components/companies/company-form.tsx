"use client";

import { createCompany } from "@/app/actions/companies";
import { Alert, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldGroup } from "@/components/ui/field";
import { FormInput, FormTextarea } from "@/lib/form-utils";
import { CompanyFormData, companySchema } from "@/schemas/company";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert } from "lucide-react";
import Link from "next/link";
import { useForm } from "react-hook-form";

export default function CompanyForm() {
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

  const onSubmit = async (data: CompanyFormData) => {
    console.log("test");
    const result = await createCompany(data);
    if (result?.error) {
      form.setError("root", { type: "server", message: result.error });
    }
  };

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <Card>
        <CardHeader>
          <CardTitle>Company Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form id="company-form" onSubmit={form.handleSubmit(onSubmit)}>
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
          </form>
        </CardContent>
        <CardFooter>
          <Field orientation="horizontal">
            <Button asChild variant="outline" disabled={form.formState.isSubmitting}>
              <Link href="/companies">Cancel</Link>
            </Button>
            <Button type="submit" disabled={form.formState.isSubmitting} form="company-form">
              {form.formState.isSubmitting ? "Creating..." : "Create Company"}
            </Button>
          </Field>
        </CardFooter>
      </Card>
    </div>
  );
}
