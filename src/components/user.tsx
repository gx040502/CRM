"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
import { usersData } from "@/data/usersData";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button"; // ✅ Import Button

export default function UsersPage() {
  const router = useRouter();
  const [view, setView] = useState<"card" | "table">("card");

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      {/* 🔍 Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-semibold">Users</h1>

        <div className="flex items-center gap-2">
          <ViewToggle view={view} setView={setView} />
          <Button
            variant="default"
            className="h-10"
            onClick={() => router.push("/users/add")} // ✅ Example route for Add User page
          >
            Add User
          </Button>
        </div>
      </div>

      {/* 👤 User List */}
      {view === "card" ? (
        <div className="grid auto-rows-min gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {usersData.length > 0 ? (
            usersData.map((user) => (
              <Link key={user.id} href={`/users/${user.id}`}>
                <Card className="hover:bg-accent/40 cursor-pointer transition">
                  <CardHeader>
                    <CardTitle className="text-lg font-semibold">{user.name}</CardTitle>
                    <CardDescription>{user.role}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <p className="text-muted-foreground text-sm">{user.company}</p>
                    <p className="text-muted-foreground text-sm">{user.email}</p>
                  </CardContent>
                </Card>
              </Link>
            ))
          ) : (
            <p className="text-center text-gray-500 col-span-full py-8">No users found.</p>
          )}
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
                    <TableRow
                      key={user.id}
                      onClick={() => router.push(`/users/${user.id}`)}
                      className="hover:bg-accent cursor-pointer transition-colors"
                    >
                      <TableCell className="font-medium">{user.name}</TableCell>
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
