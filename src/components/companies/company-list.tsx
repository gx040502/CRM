"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { Company } from "@/lib/types/prisma";
import { useViewStore } from "@/stores/view-store";
import { ViewType } from "@/types/enums/view-type";
import { Ellipsis, LayoutGrid, List, PlusIcon, SearchIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function CompanyList({ companyList }: Readonly<{ companyList: Company[] }>) {
  const viewStore = useViewStore();
  const router = useRouter();
  const [search, setSearch] = useState("");

  const filteredCompanies = companyList.filter(
    (company) =>
      company.name.toLowerCase().includes(search.toLowerCase()) ||
      company.industry?.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <div className="grid grid-cols-5 gap-2">
        <InputGroup className="col-span-2">
          <InputGroupInput
            placeholder="Search companies..."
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
          <DropdownMenuContent align="start">
            <ToggleGroup
              type="single"
              variant="outline"
              className="pt-2 pb-4"
              value={viewStore.view === ViewType.CARD ? "card" : "table"}
              onValueChange={(value) => {
                if (value === "card") viewStore.setView(ViewType.CARD);
                if (value === "table") viewStore.setView(ViewType.TABLE);
              }}
            >
              <ToggleGroupItem value="card" aria-label="Toggle card">
                <LayoutGrid />
                Card
              </ToggleGroupItem>
              <ToggleGroupItem value="table" aria-label="Toggle table">
                <List />
                Table
              </ToggleGroupItem>
            </ToggleGroup>
            <DropdownMenuItem>Export</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <div className="col-start-5 ml-auto text-sm">
          <Button asChild variant="outline">
            <Link href={`/companies/new`}>
              <PlusIcon />
              Add Company
            </Link>
          </Button>
        </div>
      </div>
      {viewStore.view === ViewType.CARD ? (
        <div className="grid auto-rows-min gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCompanies.length > 0 ? (
            filteredCompanies.map((company) => (
              <Link key={company.id} href={`/companies/${company.id}`}>
                <Card className="hover:bg-accent cursor-pointer transition-colors">
                  <CardHeader>
                    <CardTitle>{company.name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription>{company.industry}</CardDescription>
                    <CardDescription>{company.address}</CardDescription>
                  </CardContent>
                </Card>
              </Link>
            ))
          ) : (
            <CardDescription className="col-span-full py-8 text-center">
              No companies found.
            </CardDescription>
          )}
        </div>
      ) : (
        <Card>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Company Name</TableHead>
                  <TableHead>Industry</TableHead>
                  <TableHead>Website</TableHead>
                  <TableHead>Address</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCompanies.length > 0 ? (
                  filteredCompanies.map((company) => (
                    <TableRow
                      key={company.id}
                      onClick={() => router.push(`/companies/${company.id}`)}
                      className="hover:bg-accent cursor-pointer transition-colors"
                    >
                      <TableCell className="font-medium">{company.name}</TableCell>
                      <TableCell>{company.industry}</TableCell>
                      <TableCell>{company.website}</TableCell>
                      <TableCell>{company.address}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center">
                      <CardDescription>No companies found.</CardDescription>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
