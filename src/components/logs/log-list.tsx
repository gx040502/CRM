"use client";

import { LogList as LogListType } from "@/app/actions/logs";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { ColumnDef, DataTable } from "@/lib/data-table";
import { Ellipsis, SearchIcon } from "lucide-react";
import { useMemo, useState } from "react";

type LogTableRow = {
  id: string;
  action: string;
  entityType: string;
  message: string;
  createdAt: Date;
};

export default function LogList({ logList }: Readonly<{ logList: LogListType }>) {
  const [search, setSearch] = useState("");

  const filteredLogs = useMemo(() => {
    return logList.filter((log) => {
      const matchesSearch =
        log.message.toLowerCase().includes(search.toLowerCase()) ||
        log.action.toLowerCase().includes(search.toLowerCase()) ||
        log.entityType.toLowerCase().includes(search.toLowerCase());

      return matchesSearch;
    });
  }, [logList, search]);

  const data: LogTableRow[] = useMemo(() => {
    return filteredLogs.map((log) => ({
      id: log.id,
      action: log.action,
      entityType: log.entityType,
      message: log.message,
      createdAt: log.createdAt,
    }));
  }, [filteredLogs]);

  const columns: ColumnDef<LogTableRow>[] = useMemo(
    () => [
      { id: "action", header: "Action" },
      { id: "entityType", header: "Entity Type" },
      { id: "message", header: "Message" },
      {
        id: "createdAt",
        header: "Date",
        cell: (row) => new Date(row.createdAt).toLocaleString(),
      },
    ],
    [],
  );

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <div className="grid grid-cols-5 gap-2">
        <InputGroup className="col-span-2">
          <InputGroupInput
            placeholder="Search logs..."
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
            <DropdownMenuItem>Export</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <DataTable columns={columns} data={data} emptyMessage="No logs found." />
    </div>
  );
}
