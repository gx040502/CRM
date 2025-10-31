"use client";

import { contactsData } from "@/components/contacts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type Company = Readonly<{
  id: number;
  name: string;
  industry?: string;
  website?: string;
  address?: string;
}>;

export default function CompanyDetails({ company }: Readonly<{ company: Company }>) {
  const filteredContacts = contactsData.filter((c) => c.company === company.name);

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Wrapper for side-by-side layout */}
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Left: Contacts Table */}
        <div className="flex-1">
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
                    filteredContacts.map((contact, index) => (
                      <TableRow key={index}>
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

        {/* Right: Company Info */}
        <div className="w-full lg:w-80">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Company Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p>
                <strong>Name:</strong> {company.name}
              </p>
              <p>
                <strong>Industry:</strong> {company.industry}
              </p>
              <p>
                <strong>Website:</strong>{" "}
                <a href={company.website} className="text-blue-600 underline" target="_blank" rel="noreferrer">
                  {company.website}
                </a>
              </p>
              <p>
                <strong>Address:</strong> {company.address}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
