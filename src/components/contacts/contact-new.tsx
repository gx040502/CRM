"use client";

import { createContact } from "@/app/actions/contacts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Field,
  FieldContent,
  FieldError,
  FieldLabel,
  FieldSeparator,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { ContactFormData, contactSchema } from "@/schemas/contact";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, ChevronsUpDown, Image as ImageIcon, Loader2, Upload, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useState, useTransition } from "react";
import { useDropzone } from "react-dropzone";
import { useForm } from "react-hook-form";

export default function ContactNew({
  companyOptions,
}: Readonly<{
  companyOptions: { value: number; label: string }[];
}>) {
  const [isPending, startTransition] = useTransition();
  const [openCombobox, setOpenCombobox] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isProcessingOCR, setIsProcessingOCR] = useState(false);
  const [ocrError, setOcrError] = useState<string | null>(null);

  const form = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      jobTitle: "",
      linkedIn: "",
      companyId: undefined,
      remark: "",
    },
  });

  const processOCR = async (file: File) => {
    setIsProcessingOCR(true);
    setOcrError(null);
    try {
    } catch (err) {
      console.error("OCR processing error:", err);
      setOcrError("Failed to process business card. Please enter details manually.");
    } finally {
      setIsProcessingOCR(false);
    }
  };

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;
    const file = acceptedFiles[0];
    setUploadedImage(file);
    setOcrError(null);

    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);

    await processOCR(file);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [".png", ".jpg", ".jpeg", ".webp"] },
    maxFiles: 1,
    multiple: false,
  });

  const handleRemoveImage = () => {
    setUploadedImage(null);
    setImagePreview(null);
    setOcrError(null);
  };

  const onSubmit = (data: ContactFormData) => {
    startTransition(async () => {
      await createContact(data);
    });
  };

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <Card>
        <CardHeader>
          <CardTitle>Card OCR Processing</CardTitle>
        </CardHeader>
        <CardContent>
          {!imagePreview ? (
            <div
              {...getRootProps()}
              className={cn(
                "cursor-pointer rounded-lg border-2 border-dashed p-8 text-center transition-colors",
                isDragActive
                  ? "border-primary bg-primary/5"
                  : "border-muted-foreground/25 hover:border-primary/50 hover:bg-accent/50",
              )}
            >
              <input {...getInputProps()} />
              <div className="flex flex-col items-center justify-center gap-3">
                <div className="bg-primary/10 rounded-full p-4">
                  <Upload className="text-primary h-8 w-8" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium">
                    {isDragActive ? "Drop the business card here" : "Upload Business Card"}
                  </p>
                  <p className="text-muted-foreground text-xs">
                    Drag and drop or click to select an image
                  </p>
                  <p className="text-muted-foreground text-xs">Supports PNG, JPG, JPEG, WEBP</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="relative">
                <div className="bg-muted relative overflow-hidden rounded-lg border">
                  <Image
                    src={imagePreview}
                    alt="Business card preview"
                    className="object-contain"
                  />
                  {isProcessingOCR && (
                    <div className="bg-background/80 absolute inset-0 flex items-center justify-center backdrop-blur-sm">
                      <div className="flex flex-col items-center gap-2">
                        <Loader2 className="text-primary h-8 w-8 animate-spin" />
                        <p className="text-sm font-medium">Processing business card...</p>
                      </div>
                    </div>
                  )}
                </div>
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="absolute -top-2 -right-2 h-8 w-8 rounded-full shadow-md"
                  onClick={handleRemoveImage}
                  disabled={isProcessingOCR}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              {ocrError && (
                <div className="bg-destructive/10 text-destructive flex items-start gap-2 rounded-md p-3 text-sm">
                  <ImageIcon className="mt-0.5 h-4 w-4 shrink-0" />
                  <p>{ocrError}</p>
                </div>
              )}
              {!isProcessingOCR && !ocrError && uploadedImage && (
                <div className="bg-primary/10 text-primary flex items-center gap-2 rounded-md p-3 text-sm">
                  <Check className="h-4 w-4 shrink-0" />
                  <p>Business card processed successfully. Review the details below.</p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Contact Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <FieldSet>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="name">Full Name*</FieldLabel>
                  <FieldContent>
                    <Input id="name" placeholder="Enter contact name" {...form.register("name")} />
                    <FieldError>{form.formState.errors.name?.message}</FieldError>
                  </FieldContent>
                </Field>
                <Field>
                  <FieldLabel htmlFor="email">Email*</FieldLabel>
                  <FieldContent>
                    <Input
                      id="email"
                      type="email"
                      placeholder="name@company.com"
                      {...form.register("email")}
                    />
                    <FieldError>{form.formState.errors.email?.message}</FieldError>
                  </FieldContent>
                </Field>
                <Field>
                  <FieldLabel htmlFor="jobTitle">Job Title*</FieldLabel>
                  <FieldContent>
                    <Input
                      id="jobTitle"
                      placeholder="e.g., Marketing Manager"
                      {...form.register("jobTitle")}
                    />
                    <FieldError>{form.formState.errors.jobTitle?.message}</FieldError>
                  </FieldContent>
                </Field>
                <Field>
                  <FieldLabel htmlFor="phone">Phone</FieldLabel>
                  <FieldContent>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="012345678"
                      {...form.register("phone")}
                    />
                    <FieldError>{form.formState.errors.phone?.message}</FieldError>
                  </FieldContent>
                </Field>
                <Field>
                  <FieldLabel htmlFor="companyId">Company*</FieldLabel>
                  <FieldContent>
                    <Popover open={openCombobox} onOpenChange={setOpenCombobox}>
                      <PopoverTrigger asChild>
                        <Button
                          type="button"
                          variant="outline"
                          aria-expanded={openCombobox}
                          className="w-full justify-between font-normal"
                        >
                          {form.watch("companyId")
                            ? companyOptions.find(
                                (company) => company.value === form.watch("companyId"),
                              )?.label
                            : "Select company..."}
                          <ChevronsUpDown className="opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0">
                        <Command shouldFilter={true}>
                          <CommandInput placeholder="Search company..." />
                          <CommandList>
                            <CommandEmpty>No company found.</CommandEmpty>
                            <CommandGroup>
                              {companyOptions.map((company) => (
                                <CommandItem
                                  key={company.value}
                                  value={company.label}
                                  onSelect={() => {
                                    form.setValue("companyId", company.value);
                                    setOpenCombobox(false);
                                  }}
                                >
                                  {company.label}
                                  <Check
                                    className={cn(
                                      "ml-auto h-4 w-4",
                                      form.watch("companyId") === company.value
                                        ? "opacity-100"
                                        : "opacity-0",
                                    )}
                                  />
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                    <FieldError>{form.formState.errors.companyId?.message}</FieldError>
                  </FieldContent>
                </Field>
                <Field>
                  <FieldLabel htmlFor="linkedIn">LinkedIn</FieldLabel>
                  <FieldContent>
                    <Input
                      id="linkedIn"
                      placeholder="linkedin.com/in/username"
                      {...form.register("linkedIn")}
                    />
                    <FieldError>{form.formState.errors.linkedIn?.message}</FieldError>
                  </FieldContent>
                </Field>
              </div>
              <FieldSeparator />
              <Field>
                <FieldLabel htmlFor="remark">Remark</FieldLabel>
                <FieldContent>
                  <Textarea
                    id="remark"
                    rows={4}
                    placeholder="Add any additional notes or remarks..."
                    {...form.register("remark")}
                  />
                  <FieldError>{form.formState.errors.remark?.message}</FieldError>
                </FieldContent>
              </Field>
              <div className="mt-4 flex gap-3">
                <Button type="submit" disabled={isPending}>
                  {isPending ? "Creating..." : "Create Contact"}
                </Button>
                <Button asChild variant="outline" disabled={isPending}>
                  <Link href="/contacts">Cancel</Link>
                </Button>
              </div>
            </FieldSet>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
