"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

export const usersData = [
  {
    id: 1,
    name: "Tan Gyap Xun",
    email: "gyapxun@example.com",
    role: "Member",
    company: "ASPL",
  },
  {
    id: 2,
    name: "Sarah Lim",
    email: "sarah.lim@example.com",
    role: "Manager",
    company: "PixeVision",
  },
];

// --- Contacts ---
export const contactsData = [
  {
    name: "Alice Tan",
    email: "alice.tan@example.com",
    phone: "+60 12-345 6789",
    jobTitle: "Marketing Manager",
    company: "ASPL",
    status: "CONTACTED",
    location: "Kuala Lumpur",
    createdAt: new Date("2025-10-10"),
    owner: usersData[0], // created by Member (Tan Gyap Xun)
  },
  {
    name: "Brian Lee",
    email: "brian.lee@example.com",
    phone: "+60 11-987 6543",
    jobTitle: "Software Engineer",
    company: "PixeVision",
    status: "INTERESTED",
    location: "Penang",
    createdAt: new Date("2025-10-25"),
    owner: usersData[1], // created by Manager (Sarah Lim)
  },
  {
    name: "Carmen Lim",
    email: "carmen.lim@example.com",
    phone: "+60 16-555 8888",
    jobTitle: "Sales Executive",
    company: "OpenRE",
    status: "QUALIFIED",
    location: "Johor Bahru",
    createdAt: new Date("2025-09-20"),
    owner: usersData[0],
  },
  {
    name: "David Wong",
    email: "david.wong@example.com",
    phone: "+60 19-444 3333",
    jobTitle: "Product Designer",
    company: "ASPL",
    status: "NEW",
    location: "Selangor",
    createdAt: new Date("2025-08-05"),
    owner: usersData[0],
  },
  {
    name: "Elaine Teo",
    email: "elaine.teo@example.com",
    phone: "+60 10-222 1111",
    jobTitle: "Account Executive",
    company: "PixeVision",
    status: "FOLLOW_UP",
    location: "Kedah",
    createdAt: new Date("2025-10-01"),
    owner: usersData[1],
  },
];

// --- Deals ---
export const dealsData = [
  {
    id: 1,
    name: "ASPL Web Revamp",
    stage: "Proposal Sent",
    expectedValue: 20000,
    actualValue: null,
    closeDate: new Date("2025-12-15"),
    users: [usersData[0]], // Member
  },
  {
    id: 2,
    name: "PixeVision App Design",
    stage: "Negotiation",
    expectedValue: 15000,
    actualValue: null,
    closeDate: new Date("2025-11-30"),
    users: [usersData[1]], // Manager
  },
  {
    id: 3,
    name: "OpenRE Integration",
    stage: "Closed Won",
    expectedValue: 30000,
    actualValue: 30000,
    closeDate: new Date("2025-09-15"),
    users: [usersData[0], usersData[1]], // both Member + Manager
  },
  {
    id: 4,
    name: "NextGen Consultancy",
    stage: "Closed Lost",
    expectedValue: 12000,
    actualValue: 0,
    closeDate: new Date("2025-08-20"),
    users: [usersData[1]], // Manager
  },
];

export default function UsersPage() {
  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <div className="grid auto-rows-min gap-4 md:grid-cols-4">
        {usersData.map((user) => (
          <Link key={user.id} href={`/users/${user.id}`}>
            
            <Card className="hover:bg-accent cursor-pointer transition-colors">
              <CardHeader>
                <CardTitle>{user.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {user.role} — {user.company}
                </p>
                <p className="text-xs text-muted-foreground">{user.email}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}

