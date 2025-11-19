"use client";

import { UserList as UserListType } from "@/app/actions/users";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ColumnDef, DataTable } from "@/lib/data-table";
import { useViewStore } from "@/stores/view-store";
import { ViewType } from "@/types/enums/view-type";
import { Ellipsis, LayoutGrid, List, PlusIcon, SearchIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

export default function UserList({
  userList,
  userLayouts,
}: Readonly<{ userList: UserListType; userLayouts: Record<string, ViewType> | undefined }>) {
  const router = useRouter();
  const [search, setSearch] = useState("");

  const viewStore = useViewStore();
  const currentView = viewStore.views.users ?? userLayouts?.users ?? ViewType.CARD;

  const handleViewChange = (value: string) => {
    viewStore.setView("users", value as ViewType);
  };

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

  const data: UserListType = useMemo(() => {
    return filteredUsers.map((user) => ({
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      company: user.company,
      salesTarget: user.salesTarget,
    }));
  }, [filteredUsers]);

  const columns: ColumnDef<UserListType[number]>[] = useMemo(
    () => [
      { id: "username", header: "Username" },
      { id: "email", header: "Email" },
      { id: "role", header: "Role" },
      { id: "company", header: "Company" },
    ],
    [],
  );

  return (
    <Tabs
      value={currentView}
      onValueChange={handleViewChange}
      className="flex flex-1 flex-col gap-4 px-4"
    >
      {" "}
      <div className="grid grid-cols-5 gap-2">
        <InputGroup className="col-span-2">
          <InputGroupInput
            placeholder="Search users..."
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
          <DropdownMenuContent align="center">
            <TabsList className="w-full">
              <TabsTrigger value={ViewType.CARD} className="flex-1">
                <LayoutGrid />
              </TabsTrigger>
              <TabsTrigger value={ViewType.TABLE} className="flex-1">
                <List />
              </TabsTrigger>
            </TabsList>
            <DropdownMenuItem>Export</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <div className="col-start-5 ml-auto text-sm">
          <Button asChild variant="outline">
            <Link href={`/users/new`}>
              <PlusIcon />
              Add User
            </Link>
          </Button>
        </div>
      </div>
      <TabsContent value={ViewType.CARD}>
        <div className="grid auto-rows-min gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredUsers.length > 0 ? (
            filteredUsers.map((user) => (
              <Link key={user.id} href={`/users/${user.id}`}>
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
      </TabsContent>
      <TabsContent value={ViewType.TABLE}>
        <DataTable
          columns={columns}
          data={data}
          onRowClick={(row) => router.push(`/users/${row.id}`)}
          emptyMessage="No users found."
        />
      </TabsContent>
    </Tabs>
  );
}
