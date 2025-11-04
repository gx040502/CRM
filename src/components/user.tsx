"use client";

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
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SearchIcon } from "lucide-react";

type User = {
  id: string;
  username: string;
  email: string;
  role: string;
  company: string;
};

export default function UsersClientPage({ usersData }: { usersData: User[] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [view, setView] = useState<"card" | "table">("card");

  const filteredUsers = usersData.filter((user) => {
    const searchLower = search.toLowerCase();
    return (
      user.username.toLowerCase().includes(searchLower) ||
      user.email.toLowerCase().includes(searchLower) ||
      user.role.toLowerCase().includes(searchLower) ||
      user.company.toLowerCase().includes(searchLower)
    );
  });

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <div className="grid auto-rows-min gap-4 md:grid-cols-3">
        <InputGroup className="col-span-2">
          <InputGroupInput
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <InputGroupAddon className="flex h-10 items-center">
            <SearchIcon className="h-4 w-4" />
          </InputGroupAddon>
        </InputGroup>
        <div className="col-span-1">
          <ViewToggle view={view} setView={setView} />
          {/* <Button variant="default" onClick={() => router.push("/users/new")}>
            Add User
          </Button> */}
        </div>
      </div>

      {view === "card" ? (
        <div className="grid auto-rows-min gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {usersData.length > 0 ? (
            usersData.map((user) => (
              <Link key={user.id} href={`/users/${user.id}`}>
                <Card className="hover:bg-accent/40 cursor-pointer transition">
                  <CardHeader>
                    <CardTitle className="text-lg font-semibold">{user.username}</CardTitle>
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
            <p className="col-span-full py-8 text-center text-gray-500">No users found.</p>
          )}
        </div>
      ) : (
        <Card>
          <CardContent>
            <Table>
              <TableCaption>A list of all users in the CRM.</TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead>Username</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead className="text-right">Company</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.length > 0 ? (
                  filteredUsers.map((user) => (
                    <TableRow
                      key={user.id}
                      onClick={() => router.push(`/users/${user.id}`)}
                      className="hover:bg-accent cursor-pointer transition-colors"
                    >
                      <TableCell className="font-medium">{user.username}</TableCell>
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
