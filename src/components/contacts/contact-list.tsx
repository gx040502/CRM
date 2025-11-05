"use client";

import { ContactListWithCompany } from "@/app/actions/contacts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SearchIcon, Share } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function ContactList({
  contactList,
}: Readonly<{ contactList: ContactListWithCompany }>) {
  const router = useRouter();
  const [search, setSearch] = useState("");

  const filteredContacts = contactList.filter((contact) => {
    const matchesSearch =
      contact.name.toLowerCase().includes(search.toLowerCase()) ||
      contact.email.toLowerCase().includes(search.toLowerCase()) ||
      (contact.company?.name?.toLowerCase().includes(search.toLowerCase()) ?? false);

    return matchesSearch;
  });

  const totalContacts = filteredContacts.length;
  const qualifiedLeads = 0;
  const followUps = 0;
  const totalCompanies = new Set(filteredContacts.map((c) => c.company?.name).filter(Boolean)).size;

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <div className="grid auto-rows-min gap-4 md:grid-cols-3">
        <InputGroup className="col-span-2">
          <InputGroupInput
            placeholder="Search contacts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
        </InputGroup>
        <Button variant="outline" className="col-span-1">
          <Share className="mr-2 h-4 w-4" />
          Export
        </Button>
      </div>
      <div className="grid auto-rows-min gap-4 md:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Total Contacts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalContacts}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Qualified Leads</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{qualifiedLeads}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Companies</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCompanies}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Follow Ups</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{followUps}</div>
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardContent>
          <Table>
            <TableCaption>A list of your recent contacts.</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Job Title</TableHead>
                <TableHead>Company</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Location</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredContacts.length > 0 ? (
                filteredContacts.map((contact) => (
                  <TableRow
                    key={contact.email}
                    onClick={() => router.push(`/contacts/${contact.id}`)}
                    className="hover:bg-accent cursor-pointer transition-colors"
                  >
                    <TableCell className="font-medium">{contact.name}</TableCell>
                    <TableCell>{contact.email}</TableCell>
                    <TableCell>{contact.phone}</TableCell>
                    <TableCell>{contact.jobTitle}</TableCell>
                    <TableCell>{contact.company?.name || "-"}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="py-4 text-center text-gray-500">
                    No contacts found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
