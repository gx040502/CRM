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
import { contactSchema } from "@/schemas/contact";
import { ContactStatus } from "@prisma/client";
import { Check, ChevronsUpDown, Image as ImageIcon, Loader2, Upload, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useState, useTransition } from "react";
import { useDropzone } from "react-dropzone";

const statusOptions: { value: ContactStatus; label: string }[] = [
  { value: "NEW", label: "New" },
  { value: "CONTACTED", label: "Contacted" },
  { value: "INTERESTED", label: "Interested" },
  { value: "QUALIFIED", label: "Qualified" },
  { value: "FOLLOW_UP", label: "Follow Up" },
  { value: "MEETING_PRESENTATION", label: "Meeting/Presentation" },
  { value: "DEMO_POC", label: "Demo/POC" },
  { value: "PROPOSAL_SENT", label: "Proposal Sent" },
  { value: "NEGOTIATION", label: "Negotiation" },
  { value: "WON", label: "Won" },
  { value: "LOST", label: "Lost" },
  { value: "DELAYED", label: "Delayed" },
];

export default function ContactNew({
  companyOptions,
}: Readonly<{ companyOptions: { value: string; label: string }[] }>) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [openCombobox, setOpenCombobox] = useState(false);

  // OCR-related state
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isProcessingOCR, setIsProcessingOCR] = useState(false);
  const [ocrError, setOcrError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    jobTitle: "",
    linkedIn: "",
    companyId: "",
    location: "",
    remark: "",
  });

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;

    const file = acceptedFiles[0];
    setUploadedImage(file);
    setOcrError(null);

    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    await processOCR(file);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/*": [".png", ".jpg", ".jpeg", ".webp"],
    },
    maxFiles: 1,
    multiple: false,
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

  // Remove uploaded image
  const handleRemoveImage = () => {
    setUploadedImage(null);
    setImagePreview(null);
    setOcrError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    const validationResult = contactSchema.safeParse({
      name: formData.name,
      email: formData.email,
      phone: formData.phone || undefined,
      jobTitle: formData.jobTitle,
      linkedIn: formData.linkedIn || undefined,
      companyId: formData.companyId ? parseInt(formData.companyId, 10) : undefined,
      location: formData.location || undefined,
      remark: formData.remark || undefined,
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
      const result = await createContact(validationResult.data);
      if (result?.error) {
        setError(result.error);
      }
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
              {!isProcessingOCR && !ocrError && (
                <div className="bg-primary/10 text-primary flex items-center gap-2 rounded-md p-3 text-sm">
                  <Check className="h-4 w-4 shrink-0" />
                  <p>Business card processed successfully. Review the auto-filled details below.</p>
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
          <form onSubmit={handleSubmit}>
            <FieldSet>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="name">Full Name*</FieldLabel>
                  <FieldContent>
                    <Input
                      id="name"
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Enter contact name"
                      aria-invalid={!!fieldErrors.name}
                    />
                    {fieldErrors.name && <FieldError>{fieldErrors.name}</FieldError>}
                  </FieldContent>
                </Field>
                <Field>
                  <FieldLabel htmlFor="email">Email*</FieldLabel>
                  <FieldContent>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="name@company.com"
                      aria-invalid={!!fieldErrors.email}
                    />
                    {fieldErrors.email && <FieldError>{fieldErrors.email}</FieldError>}
                  </FieldContent>
                </Field>
                <Field>
                  <FieldLabel htmlFor="jobTitle">Job Title*</FieldLabel>
                  <FieldContent>
                    <Input
                      id="jobTitle"
                      type="text"
                      value={formData.jobTitle}
                      onChange={(e) => setFormData({ ...formData, jobTitle: e.target.value })}
                      placeholder="e.g., Marketing Manager"
                      aria-invalid={!!fieldErrors.jobTitle}
                    />
                    {fieldErrors.jobTitle && <FieldError>{fieldErrors.jobTitle}</FieldError>}
                  </FieldContent>
                </Field>
                <Field>
                  <FieldLabel htmlFor="phone">Phone</FieldLabel>
                  <FieldContent>
                    <Input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="012345678"
                      aria-invalid={!!fieldErrors.phone}
                    />
                    {fieldErrors.phone && <FieldError>{fieldErrors.phone}</FieldError>}
                  </FieldContent>
                </Field>
                <Field>
                  <FieldLabel htmlFor="company">Company*</FieldLabel>
                  <FieldContent>
                    <Popover open={openCombobox} onOpenChange={setOpenCombobox}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          aria-expanded={openCombobox}
                          aria-invalid={!!fieldErrors.companyId}
                          className="w-full justify-between font-normal"
                        >
                          {formData.companyId
                            ? companyOptions.find((company) => company.value === formData.companyId)
                                ?.label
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
                                    setFormData({
                                      ...formData,
                                      companyId: company.value,
                                    });
                                    setOpenCombobox(false);
                                  }}
                                  className="cursor-pointer"
                                >
                                  {company.label}
                                  <Check
                                    className={cn(
                                      "ml-auto h-4 w-4",
                                      formData.companyId === company.value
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
                    {fieldErrors.companyId && <FieldError>{fieldErrors.companyId}</FieldError>}
                  </FieldContent>
                </Field>
                <Field>
                  <FieldLabel htmlFor="linkedIn">LinkedIn</FieldLabel>
                  <FieldContent>
                    <Input
                      id="linkedIn"
                      type="text"
                      value={formData.linkedIn}
                      onChange={(e) => setFormData({ ...formData, linkedIn: e.target.value })}
                      placeholder="linkedin.com/in/username"
                      aria-invalid={!!fieldErrors.linkedIn}
                    />
                    {fieldErrors.linkedIn && <FieldError>{fieldErrors.linkedIn}</FieldError>}
                  </FieldContent>
                </Field>
              </div>
              <FieldSeparator />
              <Field>
                <FieldLabel htmlFor="remark">Remark</FieldLabel>
                <FieldContent>
                  <Textarea
                    id="remark"
                    value={formData.remark}
                    onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
                    placeholder="Add any additional notes or remarks..."
                    rows={4}
                    aria-invalid={!!fieldErrors.remark}
                  />
                  {fieldErrors.remark && <FieldError>{fieldErrors.remark}</FieldError>}
                </FieldContent>
              </Field>
              {error && (
                <div className="bg-destructive/10 text-destructive mt-4 rounded-md p-3 text-sm">
                  {error}
                </div>
              )}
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
