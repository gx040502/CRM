"use client";

import { login } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldGroup } from "@/components/ui/field";
import { FormInput, FormPasswordInput } from "@/lib/form-utils";
import { cn } from "@/lib/utils";
import { LoginFormData, loginSchema } from "@/schemas/auth";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert } from "lucide-react";
import { useForm } from "react-hook-form";
import { Alert, AlertTitle } from "./ui/alert";

export function LoginForm({ className, ...props }: React.ComponentProps<"div">) {
  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    const result = await login(data);
    if (result?.error) {
      form.setError("root", { type: "server", message: result.error });
    }
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Login to your account</CardTitle>
          <CardDescription>Enter your email below to login to your account</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <FieldGroup>
              <FormInput
                form={form}
                name="username"
                label="Username"
                props={{ placeholder: "Enter your username" }}
              />
              <FormPasswordInput
                form={form}
                name="password"
                label="Password"
                props={{ placeholder: "Enter password" }}
              />
              {form.formState.errors.root?.message && (
                <Alert variant="destructive">
                  <CircleAlert />
                  <AlertTitle>{form.formState.errors.root.message}</AlertTitle>
                </Alert>
              )}
              <Field>
                <Button type="submit" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting ? "Logging in..." : "Login"}
                </Button>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
