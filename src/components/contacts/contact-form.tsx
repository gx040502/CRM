"use client";

import { createContact } from "@/app/actions/contacts";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { Field, FieldGroup, FieldSeparator } from "@/components/ui/field";
import { FormCombobox, FormInput, FormTextarea } from "@/lib/form-utils";
import { ocrBusinessCard } from "@/lib/ocr-business-card";
import { cn, formatPhoneNumber } from "@/lib/utils";
import { ContactFormData, contactSchema } from "@/schemas/contact";
import { OCRStatus } from "@/types/enums/ocr-status";
import { OCRCompany } from "@/types/ocr-company";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CheckCircle2Icon,
  CircleAlert,
  Image as ImageIcon,
  Loader2,
  Plus,
  Upload,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { useForm } from "react-hook-form";
import CompanyCreateModal from "./company-create-modal";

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

  const [openCompanyModal, setOpenCompanyModal] = useState(false);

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
    <Dialog open={openCompanyModal} onOpenChange={setOpenCompanyModal}>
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
                          <DialogTrigger asChild>
                            <Button variant="destructive" className="w-full">
                              Create company
                            </Button>
                          </DialogTrigger>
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
            <form id="contact-form" onSubmit={form.handleSubmit(onSubmit)}>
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
                  <div className="flex flex-col gap-2">
                    <FormCombobox
                      form={form}
                      name="companyId"
                      label="Company*"
                      options={companyList}
                      placeholder="Select company"
                      searchPlaceholder="Search companies..."
                      emptyText="No company found"
                    />
                    <DialogTrigger asChild>
                      <Button variant="outline" className="justify-start">
                        <Plus />
                        Create company
                      </Button>
                    </DialogTrigger>
                  </div>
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
              </FieldGroup>
            </form>
          </CardContent>
          <CardContent>
            <Alert variant="destructive">
              <CircleAlert />
              <AlertTitle>Contact cannot be edited or deleted once created.</AlertTitle>
            </Alert>
          </CardContent>
          <CardFooter>
            <Field orientation="horizontal">
              <Button asChild variant="outline" disabled={form.formState.isSubmitting}>
                <Link href="/contacts">Cancel</Link>
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting} form="contact-form">
                {form.formState.isSubmitting ? "Creating..." : "Create Contact"}
              </Button>
            </Field>
          </CardFooter>
        </Card>
      </div>
      <CompanyCreateModal
        companyDetails={companyData}
        onCompanyCreated={handleCompanyCreated}
        setOpenCompanyModal={setOpenCompanyModal}
      />
    </Dialog>
  );
}
