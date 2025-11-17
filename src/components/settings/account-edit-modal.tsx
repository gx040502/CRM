import { updateAccount } from "@/app/actions/settings";
import { User } from "@/app/actions/users";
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
import { FormInput } from "@/lib/form-utils";
import { AccountFormData, accountSchema } from "@/schemas/settings";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";

export default function AccountEditModal({
  user,
  openEditModal,
  setOpenEditModal,
}: Readonly<{
  user: User;
  openEditModal: boolean;
  setOpenEditModal: (open: boolean) => void;
}>) {
  const form = useForm<AccountFormData>({
    resolver: zodResolver(accountSchema),
    defaultValues: {
      username: user.username,
      email: user.email,
    },
  });

  useEffect(() => {
    if (openEditModal) {
      form.reset({
        username: user.username,
        email: user.email,
      });
    }
  }, [openEditModal, user, form]);

  const onSubmit = async (data: AccountFormData) => {
    const result = await updateAccount(user.id, data);
    if (result?.error) {
      form.setError("root", { type: "server", message: result.error });
    } else {
      setOpenEditModal(false);
    }
  };

  return (
    <form id="account-edit-form" onSubmit={form.handleSubmit(onSubmit)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Account</DialogTitle>
          <DialogDescription>
            Make changes to your account here. Click save when you&apos;re done.
          </DialogDescription>
        </DialogHeader>
        <FieldGroup>
          <div className="grid grid-cols-1 gap-4">
            <FormInput
              form={form}
              name="username"
              label="Username*"
              props={{ placeholder: "Enter username" }}
            />
            <FormInput
              form={form}
              name="email"
              label="Email*"
              props={{ placeholder: "example@company.com" }}
            />
          </div>
        </FieldGroup>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" disabled={form.formState.isSubmitting}>
              Cancel
            </Button>
          </DialogClose>
          <Button
            type="submit"
            form="account-edit-form"
            disabled={form.formState.isSubmitting || !form.formState.isDirty}
          >
            {form.formState.isSubmitting ? "Saving..." : "Save Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </form>
  );
}
