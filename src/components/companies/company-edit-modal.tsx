import { Company, updateCompany } from "@/app/actions/companies";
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
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";

export default function CompanyEditModal({
  company,
  openEditModal,
  setOpenEditModal,
}: Readonly<{
  company: Company;
  openEditModal: boolean;
  setOpenEditModal: (open: boolean) => void;
}>) {
  const form = useForm<CompanyFormData>({
    resolver: zodResolver(companySchema),
    defaultValues: {
      name: company.name,
      registrationNumber: company.registrationNumber,
      industry: company.industry,
      website: company.website || "",
      address: company.address || "",
    },
  });

  useEffect(() => {
    if (openEditModal) {
      form.reset({
        name: company.name,
        registrationNumber: company.registrationNumber,
        industry: company.industry,
        website: company.website || "",
        address: company.address || "",
      });
    }
  }, [openEditModal, company, form]);

  const onSubmit = async (data: CompanyFormData) => {
    const result = await updateCompany(company.id, data);
    if (result?.error) {
      form.setError("root", { type: "server", message: result.error });
    } else {
      setOpenEditModal(false);
    }
  };

  return (
    <form id="company-edit-form" onSubmit={form.handleSubmit(onSubmit)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Company</DialogTitle>
          <DialogDescription>
            Make changes to your company here. Click save when you&apos;re done.
          </DialogDescription>
        </DialogHeader>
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
          <Button
            type="submit"
            form="company-edit-form"
            disabled={form.formState.isSubmitting || !form.formState.isDirty}
          >
            {form.formState.isSubmitting ? "Saving..." : "Save Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </form>
  );
}
