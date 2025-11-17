import { updateGemini } from "@/app/actions/settings";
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
import { ApiKeyFormData, geminiKeySchema } from "@/schemas/settings";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";

export default function ApiKeyModal({
  user,
  geminiKey,
  openEditModal,
  setOpenEditModal,
}: Readonly<{
  user: User;
  geminiKey: string | null;
  openEditModal: boolean;
  setOpenEditModal: (open: boolean) => void;
}>) {
  const form = useForm<ApiKeyFormData>({
    resolver: zodResolver(geminiKeySchema),
    defaultValues: { geminiKey: geminiKey ?? "" },
  });

  useEffect(() => {
    if (openEditModal) {
      form.reset({ geminiKey: geminiKey ?? "" });
    }
  }, [openEditModal, geminiKey, form]);

  const onSubmit = async (data: ApiKeyFormData) => {
    const result = await updateGemini(user.id, data);
    if (result?.error) {
      form.setError("root", { type: "server", message: result.error });
    } else {
      setOpenEditModal(false);
    }
  };

  return (
    <form id="api-key-form" onSubmit={form.handleSubmit(onSubmit)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Manage Gemini API Key</DialogTitle>
        </DialogHeader>
        <FieldGroup>
          <FormPasswordInput
            form={form}
            name="geminiKey"
            label="Gemini API Key"
            props={{ placeholder: "xxxxxxxxxxxxxxxxxx" }}
          />
        </FieldGroup>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" disabled={form.formState.isSubmitting}>
              Cancel
            </Button>
          </DialogClose>
          <Button
            type="submit"
            form="api-key-form"
            disabled={form.formState.isSubmitting || !form.formState.isDirty}
          >
            {form.formState.isSubmitting ? "Saving..." : "Save Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </form>
  );
}
