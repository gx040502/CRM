"use client";

import { Deal, updateDeal } from "@/app/actions/deals";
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
import { FormCombobox, FormDate, FormInput, FormSelect } from "@/lib/form-utils";
import { DealFormData, dealSchema } from "@/schemas/deal";
import { DealStatusEnum } from "@/types/enums/deal-status";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";

export default function DealEditModal({
  deal,
  userList,
  contactList,
  openEditModal,
  setOpenEditModal,
}: Readonly<{
  deal: Deal;
  userList: { value: string; label: string }[];
  contactList: { value: number; label: string }[];
  openEditModal: boolean;
  setOpenEditModal: (open: boolean) => void;
}>) {
  const form = useForm<DealFormData>({
    resolver: zodResolver(dealSchema),
    defaultValues: {
      name: deal.name,
      stage: deal.stage,
      expectedValue: deal.expectedValue || undefined,
      actualValue: deal.actualValue || undefined,
      closeDate: deal.closeDate || undefined,
      contactId: deal.contactId,
      ownerId: deal.ownerId,
    },
  });

  useEffect(() => {
    if (openEditModal) {
      form.reset({
        name: deal.name,
        stage: deal.stage,
        expectedValue: deal.expectedValue || undefined,
        actualValue: deal.actualValue || undefined,
        closeDate: deal.closeDate || undefined,
        contactId: deal.contactId,
        ownerId: deal.ownerId,
      });
    }
  }, [openEditModal, deal, form]);

  const onSubmit = async (data: DealFormData) => {
    const result = await updateDeal(deal.id, data);
    if (result?.error) {
      form.setError("root", { type: "server", message: result.error });
    } else {
      setOpenEditModal(false);
    }
  };

  return (
    <form id="deal-edit-form" onSubmit={form.handleSubmit(onSubmit)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Deal</DialogTitle>
          <DialogDescription>Make changes to your deal here.</DialogDescription>
        </DialogHeader>
        <FieldGroup>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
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
              name="expectedValue"
              label="Expected Value*"
              props={{ type: "number", placeholder: "Enter expected value" }}
            />
            <FormInput
              form={form}
              name="actualValue"
              label="Actual Value"
              props={{ type: "number", placeholder: "Enter actual value" }}
            />
            <FormCombobox
              form={form}
              name="ownerId"
              label="Owner*"
              options={userList}
              placeholder="Select user"
              searchPlaceholder="Search users..."
              emptyText="No users found"
            />
          </div>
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
            disabled={form.formState.isSubmitting || !form.formState.isDirty}
            form="deal-edit-form"
          >
            {form.formState.isSubmitting ? "Saving..." : "Save Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </form>
  );
}
