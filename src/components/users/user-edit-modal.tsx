import { updateUser, User } from "@/app/actions/users";
import { Button } from "@/components/ui/button";
import {
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FieldGroup } from "@/components/ui/field";
import { FormInput, FormSelect } from "@/lib/form-utils";
import { UserRole } from "@/lib/types/prisma";
import { UserEditFormData, userEditSchema } from "@/schemas/user";
import { BusinessUnitEnum } from "@/types/enums/business-unit";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";

export default function UserEditModal({
  user,
  openEditModal,
  setOpenEditModal,
}: Readonly<{
  user: User;
  openEditModal: boolean;
  setOpenEditModal: (open: boolean) => void;
}>) {
  const form = useForm<UserEditFormData>({
    resolver: zodResolver(userEditSchema),
    defaultValues: {
      username: user.username,
      email: user.email,
      role: user.role,
      businessUnit: user.businessUnit,
    },
  });

  useEffect(() => {
    if (openEditModal) {
      form.reset({
        username: user.username,
        email: user.email,
        role: user.role,
        businessUnit: user.businessUnit,
      });
    }
  }, [openEditModal, user, form]);

  const onSubmit = async (data: UserEditFormData) => {
    const result = await updateUser(user.id, data);
    if (result?.error) {
      form.setError("root", { type: "server", message: result.error });
    } else {
      setOpenEditModal(false);
    }
  };

  return (
    <form id="user-edit-form" onSubmit={form.handleSubmit(onSubmit)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit User</DialogTitle>
        </DialogHeader>
        <FieldGroup>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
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
            <FormSelect
              form={form}
              name="role"
              label="Role*"
              options={Object.values(UserRole)}
              placeholder="Select Role"
              selectLabel="Role"
            />
            <FormSelect
              form={form}
              name="businessUnit"
              label="Business Unit*"
              options={Object.entries(BusinessUnitEnum).map(([key, value]) => ({
                value: key,
                label: value,
              }))}
              placeholder="Select Business Unit"
              selectLabel="Business Unit"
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
            form="user-edit-form"
            disabled={form.formState.isSubmitting || !form.formState.isDirty}
          >
            {form.formState.isSubmitting ? "Saving..." : "Save Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </form>
  );
}
