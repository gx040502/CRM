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
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { ColumnDef, DataTable } from "@/lib/data-table";
import type { Company } from "@/lib/types/prisma";
import { useViewStore } from "@/stores/view-store";
import { ViewType } from "@/types/enums/view-type";
import { Ellipsis, LayoutGrid, List, PlusIcon, SearchIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

export type CompanyTableRow = {
  name: string;
  industry: string;
  website: string;
  address: string;
  id: number;
};

export default function CompanyList({ companyList }: Readonly<{ companyList: Company[] }>) {
  const viewStore = useViewStore();
  const router = useRouter();
  const [search, setSearch] = useState("");

  const filteredCompanies = useMemo(() => {
    return companyList.filter(
      (company) =>
        company.name.toLowerCase().includes(search.toLowerCase()) ||
        company.industry?.toLowerCase().includes(search.toLowerCase()),
    );
  }, [companyList, search]);

  const data: CompanyTableRow[] = useMemo(() => {
    return filteredCompanies.map((company) => ({
      id: company.id,
      name: company.name,
      industry: company.industry || "-",
      website: company.website || "-",
      address: company.address || "-",
    }));
  }, [filteredCompanies]);

  const columns: ColumnDef<CompanyTableRow>[] = useMemo(
    () => [
      { id: "name", header: "Company Name" },
      { id: "industry", header: "Industry" },
      { id: "website", header: "Website" },
      { id: "address", header: "Address" },
    ],
    [],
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
                    <CardDescription>{company.address ?? "NA"}</CardDescription>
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
        <DataTable
          columns={columns}
          data={data}
          onRowClick={(row) => router.push(`/companies/${row.id}`)}
          emptyMessage="No companies found."
        />
      )}
    </div>
  );
}
