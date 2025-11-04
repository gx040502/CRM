"use client";

import { createCompany } from "@/app/actions/companies";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldContent, FieldError, FieldLabel, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { companySchema } from "@/schemas/company";
import Link from "next/link";
import { useState, useTransition } from "react";

export default function CompanyNew() {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState({
    name: "",
    industry: "",
    website: "",
    address: "",
    registrationNumber: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    const validationResult = companySchema.safeParse({
      name: formData.name,
      industry: formData.industry,
      website: formData.website || undefined,
      address: formData.address || undefined,
      registrationNumber: formData.registrationNumber || undefined,
    });

    if (!validationResult.success) {
      const errorMap: Record<string, string> = {};
      for (const issue of validationResult.error.issues) {
        if (issue.path.length > 0) {
          const key = issue.path[0].toString();
          if (!errorMap[key]) {
            errorMap[key] = issue.message;
          }
        }
      }
      setFieldErrors(errorMap);
      return;
    }

    startTransition(async () => {
      const result = await createCompany(validationResult.data);
      if (result?.error) {
        setError(result.error);
      }
    });
  };

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <Card>
        <CardHeader>
          <CardTitle>Company Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <FieldSet>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="name">Company Name*</FieldLabel>
                  <FieldContent>
                    <Input
                      id="name"
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Enter company name"
                      aria-invalid={!!fieldErrors.name}
                    />
                    {fieldErrors.name && <FieldError>{fieldErrors.name}</FieldError>}
                  </FieldContent>
                </Field>
                <Field>
                  <FieldLabel htmlFor="registrationNumber">Registration Number*</FieldLabel>
                  <FieldContent>
                    <Input
                      id="registrationNumber"
                      type="text"
                      value={formData.registrationNumber}
                      onChange={(e) =>
                        setFormData({ ...formData, registrationNumber: e.target.value })
                      }
                      placeholder="e.g. 12345678"
                      aria-invalid={!!fieldErrors.registrationNumber}
                    />
                    {fieldErrors.registrationNumber && (
                      <FieldError>{fieldErrors.registrationNumber}</FieldError>
                    )}
                  </FieldContent>
                </Field>
                <Field>
                  <FieldLabel htmlFor="industry">Industry*</FieldLabel>
                  <FieldContent>
                    <Input
                      id="industry"
                      type="text"
                      value={formData.industry}
                      onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                      placeholder="e.g. Technology, Finance, Healthcare"
                      aria-invalid={!!fieldErrors.industry}
                    />
                    {fieldErrors.industry && <FieldError>{fieldErrors.industry}</FieldError>}
                  </FieldContent>
                </Field>
                <Field>
                  <FieldLabel htmlFor="website">Website</FieldLabel>
                  <FieldContent>
                    <Input
                      id="website"
                      type="text"
                      value={formData.website}
                      onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                      placeholder="https://example.com"
                      aria-invalid={!!fieldErrors.website}
                    />
                    {fieldErrors.website && <FieldError>{fieldErrors.website}</FieldError>}
                  </FieldContent>
                </Field>
              </div>
              <Field>
                <FieldLabel htmlFor="address">Address</FieldLabel>
                <FieldContent>
                  <Textarea
                    id="address"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="Enter full company address..."
                    rows={4}
                    aria-invalid={!!fieldErrors.address}
                  />
                  {fieldErrors.address && <FieldError>{fieldErrors.address}</FieldError>}
                </FieldContent>
              </Field>
              {error && (
                <div className="bg-destructive/10 text-destructive mt-4 rounded-md p-3 text-sm">
                  {error}
                </div>
              )}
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
