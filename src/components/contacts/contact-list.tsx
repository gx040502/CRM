"use client";

import { ContactListWithCompany } from "@/app/actions/contacts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ColumnDef, DataTable } from "@/lib/data-table";
import { useViewStore } from "@/stores/view-store";
import { DealStatusEnum } from "@/types/enums/deal-status";
import { ViewTypeEnum } from "@/types/enums/view-type";
import { Ellipsis, LayoutGrid, List, PlusIcon, SearchIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

type ContactTableRow = {
  id: number;
  name: string;
  email: string;
  phone: string;
  jobTitle: string;
  company: string;
  status: string;
};

const DEAL_STATUSES = Object.keys(DealStatusEnum) as Array<keyof typeof DealStatusEnum>;

export default function ContactList({
  contactList,
  userLayouts,
}: Readonly<{
  contactList: ContactListWithCompany;
  userLayouts: Record<string, ViewTypeEnum> | undefined;
}>) {
  const router = useRouter();
  const [search, setSearch] = useState("");

  const viewStore = useViewStore();
  const currentView = viewStore.views.contacts ?? userLayouts?.contacts ?? ViewTypeEnum.TABLE;

  const handleViewChange = (value: string) => {
    viewStore.setView("contacts", value as ViewTypeEnum);
  };

  const filteredContacts = useMemo(() => {
    return contactList.filter((contact) => {
      const matchesSearch =
        contact.name.toLowerCase().includes(search.toLowerCase()) ||
        contact.email.toLowerCase().includes(search.toLowerCase()) ||
        (contact.company?.name?.toLowerCase().includes(search.toLowerCase()) ?? false);

      return matchesSearch;
    });
  }, [contactList, search]);

  const data: ContactTableRow[] = useMemo(() => {
    return filteredContacts.map((contact) => ({
      id: contact.id,
      name: contact.name,
      email: contact.email,
      phone: contact.phone || "-",
      jobTitle: contact.jobTitle || "-",
      company: contact.company?.name || "-",
      status: contact.deals?.[0]?.stage
        ? DEAL_STATUSES.slice(0, 3).includes(contact.deals[0].stage)
          ? "Not Quality"
          : "Quality"
        : "Not Quality",
    }));
  }, [filteredContacts]);

  const qualityLeads = useMemo(() => {
    return filteredContacts.filter((contact) => {
      if (!contact.deals?.[0]?.stage) return false;
      return !DEAL_STATUSES.slice(0, 3).includes(contact.deals[0].stage);
    }).length;
  }, [filteredContacts]);

  const columns: ColumnDef<ContactTableRow>[] = useMemo(
    () => [
      { id: "name", header: "Name" },
      { id: "email", header: "Email" },
      { id: "phone", header: "Phone" },
      { id: "jobTitle", header: "Job Title" },
      { id: "company", header: "Company" },
      { id: "status", header: "Status" },
    ],
    [],
  );

  return (
    <Tabs
      value={currentView}
      onValueChange={handleViewChange}
      className="flex flex-1 flex-col gap-4 px-4"
    >
      <div className="grid grid-cols-5 gap-2">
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
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon">
              <Ellipsis />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="center">
            <TabsList className="w-full">
              <TabsTrigger value={ViewTypeEnum.CARD} className="flex-1">
                <LayoutGrid />
              </TabsTrigger>
              <TabsTrigger value={ViewTypeEnum.TABLE} className="flex-1">
                <List />
              </TabsTrigger>
            </TabsList>
            <DropdownMenuItem>Export</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <div className="col-start-5 ml-auto text-sm">
          <Button asChild variant="outline">
            <Link href={`/contacts/new`}>
              <PlusIcon />
              Add Contacts
            </Link>
          </Button>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader>
            <div className="flex flex-row items-center justify-between">
              <CardDescription>Total Contacts</CardDescription>
              <HoverCard>
                <HoverCardTrigger asChild>
                  <Badge className="h-5 min-w-5 cursor-pointer rounded-full px-1 font-mono tabular-nums">
                    i
                  </Badge>
                </HoverCardTrigger>
                <HoverCardContent className="w-80">
                  <div className="flex justify-between gap-4">
                    <div className="space-y-1">
                      <CardTitle>Total Contacts</CardTitle>
                      <CardDescription>
                        Total number of all{" "}
                        <span className="text-foreground font-medium">contacts</span> from{" "}
                        <span className="text-foreground font-medium">all business units</span>.
                      </CardDescription>
                    </div>
                  </div>
                </HoverCardContent>
              </HoverCard>
            </div>
            <CardTitle className="text-2xl font-bold">{filteredContacts.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <div className="flex flex-row items-center justify-between">
              <CardDescription>Filtered Results</CardDescription>
              <HoverCard>
                <HoverCardTrigger asChild>
                  <Badge className="h-5 min-w-5 cursor-pointer rounded-full px-1 font-mono tabular-nums">
                    i
                  </Badge>
                </HoverCardTrigger>
                <HoverCardContent className="w-80">
                  <div className="flex justify-between gap-4">
                    <div className="space-y-1">
                      <CardTitle>Total Filtered Contacts</CardTitle>
                      <CardDescription>
                        Total number of all{" "}
                        <span className="text-foreground font-medium">filtered contacts</span> based
                        on the search bar.
                      </CardDescription>
                    </div>
                  </div>
                </HoverCardContent>
              </HoverCard>
            </div>
            <CardTitle className="text-2xl font-bold">
              {search ? filteredContacts.length : contactList.length}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <div className="flex flex-row items-center justify-between">
              <CardDescription>Companies</CardDescription>
              <HoverCard>
                <HoverCardTrigger asChild>
                  <Badge className="h-5 min-w-5 cursor-pointer rounded-full px-1 font-mono tabular-nums">
                    i
                  </Badge>
                </HoverCardTrigger>
                <HoverCardContent className="w-80">
                  <div className="flex justify-between gap-4">
                    <div className="space-y-1">
                      <CardTitle>Total Number of Comapanies</CardTitle>
                      <CardDescription>
                        Total number of all{" "}
                        <span className="text-foreground font-medium">companies</span> exist.
                      </CardDescription>
                    </div>
                  </div>
                </HoverCardContent>
              </HoverCard>
            </div>
            <CardTitle className="text-2xl font-bold">
              {new Set(filteredContacts.map((c) => c.company?.name).filter(Boolean)).size}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <div className="flex flex-row items-center justify-between">
              <CardDescription>Quality Leads</CardDescription>
              <HoverCard>
                <HoverCardTrigger asChild>
                  <Badge className="h-5 min-w-5 cursor-pointer rounded-full px-1 font-mono tabular-nums">
                    i
                  </Badge>
                </HoverCardTrigger>
                <HoverCardContent className="w-80 p-4">
                  <div className="flex flex-col gap-3">
                    <CardTitle>Total Active Deals</CardTitle>
                    <CardDescription>
                      Total number of all{" "}
                      <span className="text-foreground font-medium">quality leads</span>.
                    </CardDescription>
                    <div className="text-sm">
                      <span className="font-semibold">Includes stages:</span>
                      <ul className="text-muted-foreground mt-1 list-inside list-disc space-y-1">
                        {[
                          DealStatusEnum.QUALIFIED,
                          DealStatusEnum.FOLLOW_UP,
                          DealStatusEnum.MEETING_PRESENTATION,
                          DealStatusEnum.DEMO_POC,
                          DealStatusEnum.PROPOSAL_SENT,
                          DealStatusEnum.NEGOTIATION,
                          DealStatusEnum.WON,
                          DealStatusEnum.LOST,
                          DealStatusEnum.DELAYED,
                        ].map((stage) => (
                          <li key={stage}>{stage}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </HoverCardContent>
              </HoverCard>
            </div>
            <CardTitle className="text-2xl font-bold">{qualityLeads}</CardTitle>
          </CardHeader>
        </Card>
      </div>
      <TabsContent value={ViewTypeEnum.CARD}>
        <div className="grid auto-rows-min gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredContacts.length > 0 ? (
            filteredContacts.map((contact) => (
              <Link key={contact.id} href={`/contacts/${contact.id}`}>
                <Card className="hover:bg-accent cursor-pointer transition-colors">
                  <CardHeader>
                    <CardTitle>{contact.name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription>{contact.jobTitle}</CardDescription>
                    <CardDescription>{contact.company.name}</CardDescription>
                  </CardContent>
                </Card>
              </Link>
            ))
          ) : (
            <CardDescription className="col-span-full py-8 text-center">
              No contacts found.
            </CardDescription>
          )}
        </div>
      </TabsContent>
      <TabsContent value={ViewTypeEnum.TABLE}>
        <DataTable
          columns={columns}
          data={data}
          onRowClick={(row) => router.push(`/contacts/${row.id}`)}
          emptyMessage="No contacts found."
        />
      </TabsContent>
    </Tabs>
  );
}
