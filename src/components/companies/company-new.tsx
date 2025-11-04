"use client";

import { createCompany } from "@/app/actions/companies";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldContent, FieldError, FieldLabel, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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
                <Field>
                  <FieldLabel htmlFor="name">Company Name*</FieldLabel>
                  <FieldContent>
                    <Input id="name" placeholder="Enter company name" {...form.register("name")} />
                    <FieldError>{form.formState.errors.name?.message}</FieldError>
                  </FieldContent>
                </Field>
                <Field>
                  <FieldLabel htmlFor="registrationNumber">Registration Number*</FieldLabel>
                  <FieldContent>
                    <Input
                      id="registrationNumber"
                      placeholder="e.g. 12345678"
                      {...form.register("registrationNumber")}
                    />
                    <FieldError>{form.formState.errors.registrationNumber?.message}</FieldError>
                  </FieldContent>
                </Field>
                <Field>
                  <FieldLabel htmlFor="industry">Industry*</FieldLabel>
                  <FieldContent>
                    <Input
                      id="industry"
                      placeholder="e.g. Technology, Finance, Healthcare"
                      {...form.register("industry")}
                    />
                    <FieldError>{form.formState.errors.industry?.message}</FieldError>
                  </FieldContent>
                </Field>
                <Field>
                  <FieldLabel htmlFor="website">Website</FieldLabel>
                  <FieldContent>
                    <Input
                      id="website"
                      placeholder="https://example.com"
                      {...form.register("website")}
                    />
                    <FieldError>{form.formState.errors.website?.message}</FieldError>
                  </FieldContent>
                </Field>
              </div>
              <Field>
                <FieldLabel htmlFor="address">Address</FieldLabel>
                <FieldContent>
                  <Textarea
                    id="address"
                    placeholder="Enter full company address..."
                    rows={4}
                    {...form.register("address")}
                  />
                  <FieldError>{form.formState.errors.address?.message}</FieldError>
                </FieldContent>
              </Field>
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
