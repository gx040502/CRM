"use client";

import { createContact } from "@/app/actions/contacts";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertDialog, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldSeparator, FieldSet } from "@/components/ui/field";
import { FormCombobox, FormInput, FormTextarea } from "@/lib/form-utils";
import { ocrBusinessCard } from "@/lib/ocr-business-card";
import { cn } from "@/lib/utils";
import { ContactFormData, contactSchema } from "@/schemas/contact";
import { OCRStatus } from "@/types/enums/ocr-status";
import { OCRCompany } from "@/types/ocr-company";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CheckCircle2Icon,
  CircleAlert,
  Image as ImageIcon,
  Loader2,
  Upload,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { useForm } from "react-hook-form";
import { CreateCompanyModal } from "./create-company-modal";

export default function ContactForm({
  companyList: initialCompanyOptions,
}: Readonly<{
  companyList: { value: number; label: string }[];
}>) {
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [ocrStatus, setOcrStatus] = useState<OCRStatus>(OCRStatus.IDLE);
  const [ocrMessage, setOcrMessage] = useState("");
  const [companyData, setCompanyData] = useState<OCRCompany>(null);
  const [companyList, setCompanyList] = useState(initialCompanyOptions);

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

  const processOCR = async () => {
    if (!file) return;
    setOcrStatus(OCRStatus.PROCESSING);
    const result = await ocrBusinessCard(file);

    if (!result.success) {
      setOcrStatus(OCRStatus.ERROR);
      setOcrMessage(result.error || "Cannot extract text from image");
      return;
    }

    const { name, email, phone, jobTitle, linkedIn, companyId, companyDetails } = result.data || {};

    form.setValue("name", name || "");
    form.setValue("email", email || "");
    form.setValue("phone", phone || "");
    form.setValue("jobTitle", jobTitle || "");
    form.setValue("linkedIn", linkedIn || "");

    if (companyId) {
      form.setValue("companyId", companyId);
      setOcrStatus(OCRStatus.DONE_WITH_COMPANY);
      return;
    }

    setOcrStatus(OCRStatus.DONE_NO_COMPANY);
    setCompanyData(
      companyDetails
        ? {
            name: companyDetails.name,
            registrationNumber: companyDetails.registrationNumber,
            industry: companyDetails.industry,
            website: companyDetails.website,
            address: companyDetails.address,
          }
        : null,
    );
  };

  const onDrop = useCallback((files: File[]) => {
    if (!files.length) return;
    const f = files[0];
    setFile(f);
    setOcrStatus(OCRStatus.IDLE);

    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result as string);
    reader.readAsDataURL(f);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [".png", ".jpg", ".jpeg"] },
    maxFiles: 1,
  });

  const removeImage = () => {
    setFile(null);
    setPreview(null);
    setOcrStatus(OCRStatus.IDLE);
  };

  const handleCompanyCreated = (company: { id: number; name: string }) => {
    setCompanyList((prev) => [...prev, { value: company.id, label: company.name }]);
    form.setValue("companyId", company.id);
    setOcrStatus(OCRStatus.DONE_WITH_COMPANY);
  };

  const onSubmit = async (data: ContactFormData) => {
    const result = await createContact(data);
    if (result?.error) {
      form.setError("root", { type: "server", message: result.error });
    }
  };

  return (
    <AlertDialog>
      <div className="flex flex-col gap-4 p-4 pt-0">
        <Card>
          <CardHeader>
            <CardTitle>Card OCR Processing</CardTitle>
          </CardHeader>
          <CardContent>
            {preview ? (
              <div className="grid grid-cols-2 gap-6">
                <Image
                  src={preview}
                  alt="Preview"
                  width={300}
                  height={200}
                  className="bg-muted w-full rounded-lg border object-contain"
                />
                <div className="flex flex-col gap-3">
                  <Button variant="outline" onClick={removeImage}>
                    <X className="h-4 w-4" />
                    Remove
                  </Button>
                  <Button onClick={processOCR} disabled={ocrStatus === OCRStatus.PROCESSING}>
                    {ocrStatus === OCRStatus.PROCESSING ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <ImageIcon className="h-4 w-4" />
                        Extract Text
                      </>
                    )}
                  </Button>
                  {ocrStatus === OCRStatus.ERROR && (
                    <Alert variant="destructive">
                      <CircleAlert />
                      <AlertTitle>{ocrMessage}</AlertTitle>
                    </Alert>
                  )}
                  {ocrStatus === OCRStatus.DONE_NO_COMPANY && (
                    <>
                      <Alert variant="destructive">
                        <CircleAlert />
                        <AlertTitle>Company not found</AlertTitle>
                        <AlertDescription className="gap-2">
                          Please click below to create the company first.
                          <AlertDialogTrigger asChild>
                            <Button variant="destructive" className="w-full">
                              Create company
                            </Button>
                          </AlertDialogTrigger>
                        </AlertDescription>
                      </Alert>
                      <Alert>
                        <CheckCircle2Icon />
                        <AlertTitle>Some text were extracted successfully</AlertTitle>
                        <AlertDescription>
                          Please confirm the below details are correct and manual key in any missing
                          fields.
                        </AlertDescription>
                      </Alert>
                    </>
                  )}
                  {ocrStatus === OCRStatus.DONE_WITH_COMPANY && (
                    <Alert>
                      <CheckCircle2Icon />
                      <AlertTitle>Text extracted successfully</AlertTitle>
                      <AlertDescription>
                        Please view below and confirm the details are correct.
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              </div>
            ) : (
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
                <Upload className="text-primary mx-auto mb-3 h-8 w-8" />
                <div>Upload Business Card</div>
                <div className="text-muted-foreground text-xs">PNG, JPG, JPEG</div>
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
                        const value = e.target.value;
                        let digits = value.replace(/\D/g, ""); // keep only numbers

                        // Remove leading "60" if user retypes
                        if (digits.startsWith("60")) {
                          digits = digits.slice(2);
                        }

                        // Limit to 9 digits after +60
                        if (digits.length > 9) digits = digits.slice(0, 9);

                        let formatted = "";
                        if (digits.length === 0) {
                          formatted = "+60 ";
                        } else if (digits.length <= 2) {
                          formatted = `+60 ${digits}`;
                        } else if (digits.length <= 5) {
                          // When typing 3rd to 5th digits: +60 12-345
                          formatted = `+60 ${digits.slice(0, 2)}-${digits.slice(2)}`;
                        } else {
                          // After 5 digits, add space: +60 12-345 6789
                          formatted = `+60 ${digits.slice(0, 2)}-${digits.slice(2, 5)} ${digits.slice(5)}`;
                        }

                        form.setValue("phone", formatted);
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
                    props={{
                      placeholder: "linkedin.com/in/username",
                    }}
                  />
                </div>
                <FieldSeparator />
                <FormTextarea form={form} name="remark" label="Remark" />
                {form.formState.errors.root?.message && (
                  <Alert variant="destructive">
                    <CircleAlert />
                    <AlertTitle>{form.formState.errors.root.message}</AlertTitle>
                  </Alert>
                )}
                <div className="mt-4 flex gap-3">
                  <Button type="submit" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting ? "Creating..." : "Create Contact"}
                  </Button>
                  <Button asChild variant="outline" disabled={form.formState.isSubmitting}>
                    <Link href="/contacts">Cancel</Link>
                  </Button>
                </div>
              </FieldSet>
            </form>
          </CardContent>
        </Card>
      </div>
      <CreateCompanyModal companyDetails={companyData} onCompanyCreated={handleCompanyCreated} />
    </AlertDialog>
  );
}
