"use client";

import { useState } from "react";
import Link from "next/link";
import { ViewToggle } from "@/components/view-toggle";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Share } from "lucide-react";

export const companiesData = [
  {
    id: 1,
    name: "ASPL",
    industry: "Software Development",
    website: "https://www.aspl.com.my",
    address: "Kuala Lumpur, Malaysia",
  },
  {
    id: 2,
    name: "PixeVision",
    industry: "Creative Design & Technology",
    website: "https://www.pixevision.com",
    address: "Penang, Malaysia",
  },
  {
    id: 3,
    name: "OpenRE",
    industry: "Real Estate Technology",
    website: "https://www.openre.com",
    address: "Johor Bahru, Malaysia",
  },
  {
    id: 4,
    name: "NextGen Solutions",
    industry: "Consulting & IT Services",
    website: "https://www.nextgensolutions.com",
    address: "Selangor, Malaysia",
  },
  {
    id: 5,
    name: "FinSure",
    industry: "Financial Services",
    website: "https://www.finsure.my",
    address: "Kedah, Malaysia",
  },
];

export default function CompaniesPage() {
  const [view, setView] = useState<"card" | "table">("card");

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      {/* Top actions */}
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-semibold">Companies</h1>
        <div className="flex gap-2">
          <Button variant="outline">
            <Share className="mr-2 h-4 w-4" />
            Export
          </Button>
          <ViewToggle view={view} setView={setView} />
        </div>
      </div>

      {/* Conditional view rendering */}
      {view === "card" ? (
        <div className="grid auto-rows-min gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {companiesData.map((company) => (
            <Link key={company.id} href={`/companies/${company.id}`}>
              <Card className="hover:bg-accent/40 transition cursor-pointer">
                <CardHeader>
                  <CardTitle className="text-lg font-semibold">{company.name}</CardTitle>
                  <CardDescription>{company.industry}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <p className="text-sm text-muted-foreground">{company.address}</p>
                  <p className="text-sm text-blue-600 hover:underline">
                    {company.website.replace("https://", "")}
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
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
                  <TableHead className="text-right">Address</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {companiesData.length > 0 ? (
                  companiesData.map((company) => (
                    <TableRow key={company.id}>
                      <TableCell className="font-medium">
                        <Link
                          href={`/companies/${company.id}`}
                          className="hover:underline text-blue-600"
                        >
                          {company.name}
                        </Link>
                      </TableCell>
                      <TableCell>{company.industry}</TableCell>
                      <TableCell>
                        <a
                          href={company.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          {company.website.replace("https://", "")}
                        </a>
                      </TableCell>
                      <TableCell className="text-right">{company.address}</TableCell>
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
