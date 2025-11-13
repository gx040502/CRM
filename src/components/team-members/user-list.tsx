"use client";

import { UserListWithoutPassword } from "@/app/actions/user";
import { Badge } from "@/components/ui/badge";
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
import { useViewStore } from "@/stores/view-store";
import { ViewType } from "@/types/enums/view-type";
import { Ellipsis, LayoutGrid, List, PlusIcon, SearchIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

export default function UserList({ userList }: Readonly<{ userList: UserListWithoutPassword }>) {
  const viewStore = useViewStore();
  const router = useRouter();
  const [search, setSearch] = useState("");

  const filteredUsers = useMemo(() => {
    return userList.filter((user) => {
      const searchLower = search.toLowerCase();
      return (
        user.username.toLowerCase().includes(searchLower) ||
        user.email.toLowerCase().includes(searchLower) ||
        user.role.toLowerCase().includes(searchLower) ||
        user.company.toLowerCase().includes(searchLower)
      );
    });
  }, [userList, search]);

  const data: UserListWithoutPassword = useMemo(() => {
    return filteredUsers.map((user) => ({
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      company: user.company,
    }));
  }, [filteredUsers]);

  const columns: ColumnDef<UserListWithoutPassword[number]>[] = useMemo(
    () => [
      { id: "username", header: "Username" },
      { id: "email", header: "Email" },
      { id: "role", header: "Role" },
      { id: "company", header: "Company" },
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
            <Link href={`/team-members/new`}>
              <PlusIcon />
              Add User
            </Link>
          </Button>
        </div>
      </div>
      {viewStore.view === ViewType.CARD ? (
        <div className="grid auto-rows-min gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredUsers.length > 0 ? (
            filteredUsers.map((user) => (
              <Link key={user.id} href={`/team-members/${user.id}`}>
                <Card className="hover:bg-accent/40 cursor-pointer transition">
                  <CardHeader>
                    <CardTitle>{user.username}</CardTitle>
                    <Badge variant="secondary">{user.role}</Badge>
                  </CardHeader>
                  <CardContent>
                    <CardDescription>{user.company}</CardDescription>
                    <CardDescription>{user.email}</CardDescription>
                  </CardContent>
                </Card>
              </Link>
            ))
          ) : (
            <p className="col-span-full py-8 text-center text-gray-500">No users found.</p>
          )}
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={data}
          onRowClick={(row) => router.push(`/team-members/${row.id}`)}
          emptyMessage="No users found."
        />
      )}
    </div>
  );
}
