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

// ---------------------------
// 🔹 Mock Data Section
// ---------------------------

// --- Users Data ---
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

// --- Contacts Data ---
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
    owner: usersData[0],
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
    owner: usersData[1],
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

// --- Deals Data ---
export const dealsData = [
  {
    id: 1,
    name: "ASPL Web Revamp",
    stage: "Proposal Sent",
    expectedValue: 20000,
    actualValue: null,
    closeDate: new Date("2025-12-15"),
    users: [usersData[0]],
  },
  {
    id: 2,
    name: "PixeVision App Design",
    stage: "Negotiation",
    expectedValue: 15000,
    actualValue: null,
    closeDate: new Date("2025-11-30"),
    users: [usersData[1]],
  },
  {
    id: 3,
    name: "OpenRE Integration",
    stage: "Closed Won",
    expectedValue: 30000,
    actualValue: 30000,
    closeDate: new Date("2025-09-15"),
    users: [usersData[0], usersData[1]],
  },
  {
    id: 4,
    name: "NextGen Consultancy",
    stage: "Closed Lost",
    expectedValue: 12000,
    actualValue: 0,
    closeDate: new Date("2025-08-20"),
    users: [usersData[1]],
  },
];

// ---------------------------
// 🔹 Main Component Section
// ---------------------------

export default function UsersPage() {
  const [view, setView] = useState<"card" | "table">("card");

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      {/* Top actions */}
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-semibold">Users</h1>
        <div className="flex gap-2">
          <Button variant="outline">
            <Share className="mr-2 h-4 w-4" />
            Export
          </Button>
          <ViewToggle view={view} setView={setView} />
        </div>
      </div>
      {view === "card" ? (
        <div className="grid auto-rows-min gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {usersData.map((user) => (
            <Link key={user.id} href={`/users/${user.id}`}>
              <Card className="hover:bg-accent/40 transition cursor-pointer">
                <CardHeader>
                  <CardTitle className="text-lg font-semibold">{user.name}</CardTitle>
                  <CardDescription>{user.role}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <p className="text-sm text-muted-foreground">{user.company}</p>
                  <p className="text-sm text-blue-600 hover:underline">{user.email}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent>
            <Table>
              <TableCaption>A list of all users in the CRM.</TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead className="text-right">Company</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {usersData.length > 0 ? (
                  usersData.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">
                        <Link
                          href={`/users/${user.id}`}
                          className="hover:underline text-blue-600"
                        >
                          {user.name}
                        </Link>
                      </TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>{user.role}</TableCell>
                      <TableCell className="text-right">{user.company}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="py-4 text-center text-gray-500">
                      No users found.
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
