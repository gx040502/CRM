"use client";

import { ContactListWithCompany } from "@/app/actions/contacts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ColumnDef,
  ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
  VisibilityState,
} from "@tanstack/react-table";
import { ArrowUpDown, ChevronDown, SearchIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

export type ContactTableRow = {
  name: string;
  email: string;
  phone: string;
  jobTitle: string;
  company: string;
  status: string;
  id: number;
};

export default function ContactList({
  contactList,
}: Readonly<{ contactList: ContactListWithCompany }>) {
  const router = useRouter();
  const [search, setSearch] = useState("");

  const filteredContacts = useMemo(() => {
    return contactList.filter((contact) => {
      const matchesSearch =
        contact.name.toLowerCase().includes(search.toLowerCase()) ||
        contact.email.toLowerCase().includes(search.toLowerCase()) ||
        (contact.company?.name?.toLowerCase().includes(search.toLowerCase()) ?? false);

      return matchesSearch;
    });
  }, [contactList, search]);

  const data: ContactTableRow[] = useMemo(() => {
    return filteredContacts.map((c) => ({
      id: c.id,
      name: c.name,
      email: c.email,
      phone: c.phone || "-",
      jobTitle: c.jobTitle || "-",
      company: c.company?.name || "-",
      status: "-",
    }));
  }, [filteredContacts]);

  const columns: ColumnDef<ContactTableRow>[] = useMemo(
    () => [
      {
        accessorKey: "name",
        header: ({ column }) => (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="flex items-center gap-1"
          >
            Name
            <ArrowUpDown
              className={`transition-transform ${
                column.getIsSorted() === "asc"
                  ? "rotate-180 text-blue-500"
                  : column.getIsSorted() === "desc"
                    ? "rotate-0 text-blue-500"
                    : "text-gray-400"
              } h-4 w-4`}
            />
          </Button>
        ),
      },
      {
        accessorKey: "email",
        header: ({ column }) => {
          return (
            <Button
              variant="ghost"
              onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
              className="flex items-center gap-1"
            >
              Email
              <ArrowUpDown
                className={`transition-transform ${
                  column.getIsSorted() === "asc"
                    ? "rotate-180 text-blue-500"
                    : column.getIsSorted() === "desc"
                      ? "rotate-0 text-blue-500"
                      : "text-gray-400"
                } h-4 w-4`}
              />
            </Button>
          );
        },
      },
      {
        accessorKey: "phone",
        header: ({ column }) => (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="flex items-center gap-1"
          >
            Phone
            <ArrowUpDown
              className={`transition-transform ${
                column.getIsSorted() === "asc"
                  ? "rotate-180 text-blue-500"
                  : column.getIsSorted() === "desc"
                    ? "rotate-0 text-blue-500"
                    : "text-gray-400"
              } h-4 w-4`}
            />
          </Button>
        ),
      },
      {
        accessorKey: "jobTitle",
        header: ({ column }) => (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="flex items-center gap-1"
          >
            Job Title
            <ArrowUpDown
              className={`transition-transform ${
                column.getIsSorted() === "asc"
                  ? "rotate-180 text-blue-500"
                  : column.getIsSorted() === "desc"
                    ? "rotate-0 text-blue-500"
                    : "text-gray-400"
              } h-4 w-4`}
            />
          </Button>
        ),
      },
      {
        accessorKey: "company",
        header: ({ column }) => (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="flex items-center gap-1"
          >
            Company
            <ArrowUpDown
              className={`transition-transform ${
                column.getIsSorted() === "asc"
                  ? "rotate-180 text-blue-500"
                  : column.getIsSorted() === "desc"
                    ? "rotate-0 text-blue-500"
                    : "text-gray-400"
              } h-4 w-4`}
            />
          </Button>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
      },
    ],
    [],
  );

  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 5 });

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      pagination,
    },
    onPaginationChange: setPagination,
  });

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      {/* Search + Columns */}
      <div className="flex items-center gap-2">
        <InputGroup className="max-w-sm">
          <InputGroupInput
            placeholder="Search contacts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
        </InputGroup>

        {/* Columns dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="ml-auto">
              Columns <ChevronDown className="ml-1 h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {table
              .getAllColumns()
              .filter((col) => col.getCanHide())
              .map((col) => (
                <DropdownMenuCheckboxItem
                  key={col.id}
                  checked={col.getIsVisible()}
                  onCheckedChange={(val) => col.toggleVisibility(!!val)}
                  className="capitalize"
                >
                  {col.id}
                </DropdownMenuCheckboxItem>
              ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Cards summary */}
      <div className="grid auto-rows-min gap-4 md:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Total Contacts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{filteredContacts.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Qualified Leads</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Companies</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {new Set(filteredContacts.map((c) => c.company?.name).filter(Boolean)).size}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Follow Ups</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
          </CardContent>
        </Card>
      </div>

      {/* Table */}
      <Card>
        <CardContent>
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.length > 0 ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    onClick={() => router.push(`/contacts/${row.original.id}`)}
                    className="hover:bg-accent cursor-pointer transition-colors"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={columns.length} className="py-4 text-center text-gray-500">
                    No contacts found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          <div className="flex items-center justify-between py-4">
            <div className="space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
              >
                Next
              </Button>
            </div>
            <div>
              Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
