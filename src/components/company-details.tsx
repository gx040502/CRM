"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { contactsData } from "@/data/contactsData";
import { useRouter } from "next/navigation";

type Company = Readonly<{
  id: number;
  name: string;
  industry?: string;
  website?: string;
  address?: string;
  registrationNumber?: string;
}>;

export default function CompanyDetails({
  selectedCompany,
}: Readonly<{ selectedCompany: Company }>) {
  const router = useRouter();
  const filteredContacts = contactsData.filter((c) => c.company === selectedCompany.name);

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle>Contacts</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Job Title</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Location</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredContacts.length > 0 ? (
                    filteredContacts.map((contact) => (
                      <TableRow
                        key={contact.id}
                        onClick={() => router.push(`/contacts/${contact.id}`)}
                        className="hover:bg-accent cursor-pointer transition-colors"
                      >
                        <TableCell>{contact.name}</TableCell>
                        <TableCell>{contact.email}</TableCell>
                        <TableCell>{contact.phone}</TableCell>
                        <TableCell>{contact.jobTitle}</TableCell>
                        <TableCell>{contact.status}</TableCell>
                        <TableCell>{contact.location}</TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} className="text-muted-foreground text-center">
                        No contacts found for this company.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Company Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex gap-1">
                <span className="text-muted-foreground font-medium">Name:</span>
                <span>{selectedCompany.name}</span>
              </div>
              <div className="flex gap-1">
                <span className="text-muted-foreground font-medium">Industry:</span>
                <span>{selectedCompany.industry}</span>
              </div>
              <div className="flex gap-1">
                <span className="text-muted-foreground font-medium">Website:</span>
                {selectedCompany.website ? (
                  <a
                    href={selectedCompany.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 underline"
                  >
                    {selectedCompany.website}
                  </a>
                ) : (
                  <span>-</span>
                )}
              </div>
              <div className="flex gap-1">
                <span className="text-muted-foreground font-medium">Address:</span>
                <span>{selectedCompany.address || "-"}</span>
              </div>
              <div className="flex gap-1">
                <span className="text-muted-foreground font-medium">
                  Company Registration Number:
                </span>
                <span>{selectedCompany.registrationNumber || "-"}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
