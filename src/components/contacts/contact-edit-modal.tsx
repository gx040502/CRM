"use client";

import { Contact, updateContact } from "@/app/actions/contacts";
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
import { FieldGroup, FieldSeparator } from "@/components/ui/field";
import { FormCombobox, FormInput, FormTextarea } from "@/lib/form-utils";
import { formatPhoneNumber } from "@/lib/utils";
import { ContactFormData, contactSchema } from "@/schemas/contact";
import { zodResolver } from "@hookform/resolvers/zod";
import { Circle } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";

export default function ContactEditModal({
  contact,
  companyList,
  openEditModal,
  setOpenEditModal,
}: Readonly<{
  contact: Contact;
  companyList: { value: number; label: string }[];
  openEditModal: boolean;
  setOpenEditModal: (open: boolean) => void;
}>) {
  const form = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: contact.name,
      email: contact.email,
      phone: contact.phone || "",
      jobTitle: contact.jobTitle,
      linkedIn: contact.linkedIn || "",
      companyId: contact.companyId,
      remark: contact.remark || "",
    },
  });

  useEffect(() => {
    if (openEditModal) {
      form.reset({
        name: contact.name,
        email: contact.email,
        phone: contact.phone || "",
        jobTitle: contact.jobTitle,
        linkedIn: contact.linkedIn || "",
        companyId: contact.companyId,
        remark: contact.remark || "",
      });
    }
  }, [openEditModal, contact, form]);

  const onSubmit = async (data: ContactFormData) => {
    const result = await updateContact(contact.id, data);
    if (result?.error) {
      form.setError("root", { type: "server", message: result.error });
    } else {
      setOpenEditModal(false);
    }
  };

  return (
    <form id="contact-edit-form" onSubmit={form.handleSubmit(onSubmit)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Contact</DialogTitle>
          <DialogDescription>
            Make changes to your contact here. Click save when you&apos;re done.
          </DialogDescription>
        </DialogHeader>
        <FieldGroup>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <FormInput
              form={form}
              name="name"
              label="Full Name*"
              props={{ placeholder: "Enter contact name" }}
            />
            <FormInput
              form={form}
              name="email"
              label="Email*"
              props={{
                type: "email",
                placeholder: "name@company.com",
              }}
            />
            <FormInput
              form={form}
              name="jobTitle"
              label="Job Title*"
              props={{
                placeholder: "e.g. Marketing Manager",
              }}
            />
            <FormInput
              form={form}
              name="phone"
              label="Phone"
              props={{
                type: "tel",
                placeholder: "+60 12-345 6789",
                onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
                  form.setValue("phone", formatPhoneNumber(e.target.value));
                },
              }}
            />
            <FormCombobox
              form={form}
              name="companyId"
              label="Company*"
              options={companyList}
              placeholder="Select company"
              searchPlaceholder="Search companies..."
              emptyText="No company found"
            />
            <FormInput
              form={form}
              name="linkedIn"
              label="LinkedIn"
              props={{ placeholder: "linkedin.com/in/username" }}
            />
          </div>
          <FieldSeparator />
          <FormTextarea form={form} name="remark" label="Remark" />
          {form.formState.errors.root?.message && (
            <Alert variant="destructive">
              <Circle />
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
            form="contact-edit-form"
            disabled={form.formState.isSubmitting || !form.formState.isDirty}
          >
            {form.formState.isSubmitting ? "Saving..." : "Save Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </form>
  );
}
