"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
import { ViewToggle } from "@/components/view-toggle";
import type { Company } from "@/lib/types/prisma";
import { useViewStore } from "@/stores/view-store";
import { ViewType } from "@/types/enums/view-type";
import { SearchIcon, Share } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function CompanyList({ companyList }: Readonly<{ companyList: Company[] }>) {
  const router = useRouter();
  const viewStore = useViewStore();
  const [search, setSearch] = useState("");

  const filteredCompanies = companyList.filter(
    (company) =>
      company.name.toLowerCase().includes(search.toLowerCase()) ||
      company.industry?.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <div className="grid auto-rows-min gap-4 md:grid-cols-3">
        <InputGroup className="col-span-2">
          <InputGroupInput
            placeholder="Search companies..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <InputGroupAddon className="flex h-10 items-center">
            <SearchIcon className="h-4 w-4" />
          </InputGroupAddon>
        </InputGroup>
        <div className="col-span-1 flex items-center justify-between">
          <Button variant="outline">
            <Share className="mr-2 h-4 w-4" />
            Export
          </Button>
          <ViewToggle />
        </div>
      </div>
      {viewStore.view === ViewType.CARD ? (
        <div className="grid auto-rows-min gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCompanies.length > 0 ? (
            filteredCompanies.map((company) => (
              <Link key={company.id} href={`/companies/${company.id}`}>
                <Card className="hover:bg-accent cursor-pointer transition-colors">
                  <CardHeader>
                    <CardTitle className="text-lg font-semibold">{company.name}</CardTitle>
                    <CardDescription>{company.industry}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground text-sm">{company.address}</p>
                  </CardContent>
                </Card>
              </Link>
            ))
          ) : (
            <p className="col-span-full py-8 text-center text-gray-500">No companies found.</p>
          )}
        </div>
      ) : (
        <Card>
          <CardContent>
            <Table>
              <TableCaption>A list of all registered companies.</TableCaption>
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
                    <TableCell colSpan={4} className="py-4 text-center text-gray-500">
                      No companies found.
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
