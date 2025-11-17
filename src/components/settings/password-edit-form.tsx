import { updateAccountPassword } from "@/app/actions/settings";
import { User } from "@/app/actions/users";
import { Button } from "@/components/ui/button";
import {
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FieldGroup } from "@/components/ui/field";
import { FormPasswordInput } from "@/lib/form-utils";
import { PasswordFormData, passwordSchema } from "@/schemas/settings";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";

export default function PasswordEditModal({
  user,
  openEditModal,
  setOpenEditModal,
}: Readonly<{
  user: User;
  openEditModal: boolean;
  setOpenEditModal: (open: boolean) => void;
}>) {
  const form = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      oldPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  useEffect(() => {
    if (openEditModal) {
      form.reset({
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    }
  }, [openEditModal, user, form]);

  const onSubmit = async (data: PasswordFormData) => {
    const result = await updateAccountPassword(user.id, data);
    if (result?.error) {
      form.setError("root", { type: "server", message: result.error });
    } else {
      setOpenEditModal(false);
    }
  };

  return (
    <form id="password-edit-form" onSubmit={form.handleSubmit(onSubmit)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Account</DialogTitle>
        </DialogHeader>
        <FieldGroup>
          <div className="grid grid-cols-1 gap-4">
            <FormPasswordInput form={form} name="oldPassword" label="Old Password" />
            <FormPasswordInput form={form} name="newPassword" label="New Password" />
            <FormPasswordInput form={form} name="confirmPassword" label="Confirm New Password" />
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
            form="password-edit-form"
            disabled={form.formState.isSubmitting || !form.formState.isDirty}
          >
            {form.formState.isSubmitting ? "Saving..." : "Save Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </form>
  );
}
