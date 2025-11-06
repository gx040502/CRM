"use client";

import { ContactListWithCompany } from "@/app/actions/contacts";
import { createDeal } from "@/app/actions/deals";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ContactStatus } from "@prisma/client";
import { useRouter } from "next/navigation";
import { useState } from "react";

type AddDealPageProps = {
  user: {
    id: string;
    username: string;
    email: string;
  };
  userContacts: {
    id: number;
    name: string;
  }[];
};


export default function AddDealPage({ user, contactList }: Readonly<{ user:any,contactList:ContactListWithCompany }>) {
  const router = useRouter();

  const [form, setForm] = useState({
    name: "",
    stage: ContactStatus.NEW,
    expectedValue: "",
    actualValue: "",
    closeDate: "",
    userId: user.id,
    contactId: "",
  });

  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState<{ id: string; username: string }[]>([
    { id: user.id, username: user.username },
  ]);
  const [contacts, setContacts] = useState(contactList);

  const handleChange = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));

    if (errors[key]) {
      let isValid = false;

      switch (key) {
        case "name":
          isValid = !!value.trim();
          break;
        case "expectedValue":
        case "actualValue":
          isValid = !isNaN(Number(value)) && Number(value) > 0;
          break;
        case "closeDate":
          isValid = !!value;
          break;
        case "contactId":
          isValid = !!value;
          break;
        case "stage":
          isValid = Object.values(ContactStatus).includes(value as ContactStatus);
          break;
      }

      if (isValid) {
        setErrors((prev) => {
          const updated = { ...prev };
          delete updated[key];
          return updated;
        });
      }
    }
  };

  const handleCreate = async () => {
    setLoading(true);
    setErrors({});
    const res = await createDeal(form);
    if (res.error) {
      const formatted: Record<string, string> = {};
      const errObj = res.error as Record<string, string[]>;
      for (const key in errObj) {
        formatted[key] = errObj[key]?.[0] || "Invalid";
      }
      setErrors(formatted);
      setLoading(false);
      return;
    }
    router.push(`/deals/${res.id}`);
    setLoading(false);
  };

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-semibold">Add New Deal</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-6">
            <div className="flex flex-col gap-4 w-full">
              <Field>
                <FieldLabel>Deal Name*</FieldLabel>
                <Input
                  placeholder="Enter deal name"
                  value={form.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                />
                {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
              </Field>
              <Field>
                <FieldLabel>Stage*</FieldLabel>
                <Select value={form.stage} onValueChange={(val) => handleChange("stage", val)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Stage" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>Stage</SelectLabel>
                      {Object.values(ContactStatus).map((stage) => (
                        <SelectItem key={stage} value={stage}>
                          {stage}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
                {errors.stage && <p className="text-sm text-red-500">{errors.stage}</p>}
              </Field>
              <Field>
                <FieldLabel>Associated Contact*</FieldLabel>
                <Select
                  value={form.contactId.toString()}
                  onValueChange={(val) => handleChange("contactId", val)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Contact" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>Contact</SelectLabel>
                      {contacts.map((contact) => (
                        <SelectItem key={contact.id} value={contact.id.toString()}>
                          {contact.name}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
                {errors.contactId && <p className="text-sm text-red-500">{errors.contactId}</p>}
              </Field>
              <Field>
                <FieldLabel>Assigned User*</FieldLabel>
                <Select value={form.userId} onValueChange={(val) => handleChange("userId", val)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select User" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>User</SelectLabel>
                      {users.map((user) => (
                        <SelectItem key={user.id} value={user.id}>
                          {user.username}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
                {errors.userId && <p className="text-sm text-red-500">{errors.userId}</p>}
              </Field>
            </div>
            <div className="flex flex-col gap-4 w-full">
              <Field>
                <FieldLabel>Expected Value*</FieldLabel>
                <Input
                  type="number"
                  placeholder="Enter expected value"
                  value={form.expectedValue}
                  onChange={(e) => handleChange("expectedValue", e.target.value)}
                />
                {errors.expectedValue && (
                  <p className="text-sm text-red-500">{errors.expectedValue}</p>
                )}
              </Field>

              <Field>
                <FieldLabel>Actual Value (optional)</FieldLabel>
                <Input
                  type="number"
                  placeholder="Enter actual value"
                  value={form.actualValue}
                  onChange={(e) => handleChange("actualValue", e.target.value)}
                />
              </Field>
              <Field>
                <FieldLabel>Close Date*</FieldLabel>
                <Input
                  type="date"
                  value={form.closeDate}
                  onChange={(e) => handleChange("closeDate", e.target.value)}
                />
                {errors.closeDate && <p className="text-sm text-red-500">{errors.closeDate}</p>}
              </Field>
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <Button variant="outline" onClick={() => router.push("/pipeline/")}>
              Cancel
            </Button>
            <Button onClick={handleCreate} disabled={loading}>
              {loading ? "Creating..." : "Create Deal"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
