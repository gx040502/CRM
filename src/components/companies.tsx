"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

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
  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <div className="grid auto-rows-min gap-4 md:grid-cols-4">
        {companiesData.map((company) => (
          <Link key={company.id} href={`/companies/${company.id}`}>
            <Card className="hover:bg-accent cursor-pointer transition-colors">
              <CardHeader>
                <CardTitle>{company.name}</CardTitle>
                <CardDescription>{company.industry}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-sm">{company.address}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
