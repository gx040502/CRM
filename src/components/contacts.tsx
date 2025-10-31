"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { contactsData } from "@/data/contactsData";
import { ContactStatus } from "@prisma/client";
import { SearchIcon, Share } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function Contacts() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const filteredContacts = contactsData.filter((contact) => {
    const matchesSearch =
      contact.name.toLowerCase().includes(search.toLowerCase()) ||
      contact.email.toLowerCase().includes(search.toLowerCase()) ||
      contact.company.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter ? contact.status === statusFilter : true;
    return matchesSearch && matchesStatus;
  });

  const totalContacts = filteredContacts.length;
  const qualifiedLeads = filteredContacts.filter(
    (c) => (c.status as unknown as ContactStatus) === ContactStatus.QUALIFIED,
  ).length;
  const followUps = filteredContacts.filter(
    (c) => (c.status as unknown as ContactStatus) === ContactStatus.FOLLOW_UP,
  ).length;
  const totalCompanies = new Set(filteredContacts.map((c) => c.company)).size;

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <div className="grid auto-rows-min gap-4 md:grid-cols-4">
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
        <Select onValueChange={(value) => setStatusFilter(value)}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Contact Status</SelectLabel>
              <SelectItem value="NEW">New</SelectItem>
              <SelectItem value="CONTACTED">Contacted</SelectItem>
              <SelectItem value="INTERESTED">Interested</SelectItem>
              <SelectItem value="QUALIFIED">Qualified</SelectItem>
              <SelectItem value="FOLLOW_UP">Follow Up</SelectItem>
              <SelectItem value="MEETING_PRESENTATION">Meeting & Presentation</SelectItem>
              <SelectItem value="DEMO_POC">Demo/POC</SelectItem>
              <SelectItem value="PROPOSAL_SENT">Proposal Sent</SelectItem>
              <SelectItem value="NEGOTIATION">Negotiation</SelectItem>
              <SelectItem value="WON">Won</SelectItem>
              <SelectItem value="LOST">Lost</SelectItem>
              <SelectItem value="DELAYED">Delayed</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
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
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Contacts</h2>
            <Button variant="default">Add Contact</Button>
          </div>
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
                    <TableCell>{contact.company}</TableCell>
                    <TableCell>{contact.status}</TableCell>
                    <TableCell className="text-right">{contact.location}</TableCell>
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
