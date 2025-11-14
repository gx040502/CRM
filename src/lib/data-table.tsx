"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { ReactNode, useMemo, useState } from "react";

type SortDirection = "asc" | "desc" | null;

export interface ColumnDef<TData> {
  id: string;
  header: string | ReactNode;
  cell?: (row: TData) => ReactNode;
  sortable?: boolean;
  className?: string;
}

interface DataTableProps<TData> {
  columns: ColumnDef<TData>[];
  data: TData[];
  onRowClick?: (row: TData) => void;
  toolbar?: ReactNode;
  emptyMessage?: string;
  pageSize?: number;
  enablePagination?: boolean;
  className?: string;
  loading?: boolean;
}

export function DataTable<TData extends Record<string, unknown>>({
  columns,
  data,
  onRowClick,
  toolbar,
  emptyMessage = "No results found.",
  pageSize = 10,
  enablePagination = true,
  className = "",
  loading = false,
}: Readonly<DataTableProps<TData>>) {
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState<string | undefined>(undefined);
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);

  // Apply sorting
  const sortedData = useMemo(() => {
    if (!sortBy || !sortDirection) return data;

    return [...data].sort((a, b) => {
      const aVal = a[sortBy as keyof TData];
      const bVal = b[sortBy as keyof TData];
      const multiplier = sortDirection === "asc" ? 1 : -1;

      if (typeof aVal === "string" && typeof bVal === "string") {
        return aVal.localeCompare(bVal) * multiplier;
      }

      if (typeof aVal === "boolean" && typeof bVal === "boolean") {
        return (aVal === bVal ? 0 : aVal ? 1 : -1) * multiplier;
      }

      return aVal > bVal ? multiplier : aVal < bVal ? -multiplier : 0;
    });
  }, [data, sortBy, sortDirection]);

  // Apply pagination
  const paginatedData = useMemo(() => {
    if (!enablePagination) return sortedData;

    const startIndex = (page - 1) * pageSize;
    return sortedData.slice(startIndex, startIndex + pageSize);
  }, [sortedData, page, pageSize, enablePagination]);

  const totalPages = Math.ceil(sortedData.length / pageSize);

  // Handle sorting
  const handleSort = (columnId: string) => {
    if (sortBy === columnId) {
      // Toggle sort direction: asc -> desc -> null
      if (sortDirection === "asc") {
        setSortDirection("desc");
      } else if (sortDirection === "desc") {
        setSortDirection(null);
        setSortBy(undefined);
      }
    } else {
      setSortBy(columnId);
      setSortDirection("asc");
    }
    setPage(1); // Reset to first page when sorting changes
  };

  const getSortIcon = (columnId: string) => {
    if (sortBy !== columnId) {
      return <ArrowUpDown className="h-4 w-4 opacity-50" />;
    }
    if (sortDirection === "asc") {
      return <ArrowUp className="h-4 w-4" />;
    }
    if (sortDirection === "desc") {
      return <ArrowDown className="h-4 w-4" />;
    }
    return <ArrowUpDown className="h-4 w-4 opacity-50" />;
  };

  return (
    <Card className={className}>
      <CardContent>
        {toolbar && <div className="mb-4">{toolbar}</div>}
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((column) => (
                <TableHead key={column.id} className={column.className}>
                  {column.sortable !== false ? (
                    <Button
                      variant="ghost"
                      onClick={() => handleSort(column.id)}
                      className="-ml-4 flex items-center gap-1"
                    >
                      {column.header}
                      {getSortIcon(column.id)}
                    </Button>
                  ) : (
                    column.header
                  )}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="text-center">
                  <CardDescription>Loading...</CardDescription>
                </TableCell>
              </TableRow>
            ) : paginatedData.length > 0 ? (
              paginatedData.map((row, rowIndex) => (
                <TableRow
                  key={rowIndex}
                  onClick={() => onRowClick?.(row)}
                  className={onRowClick ? "hover:bg-accent cursor-pointer transition-colors" : ""}
                >
                  {columns.map((column) => (
                    <TableCell key={column.id} className={column.className}>
                      {column.cell ? column.cell(row) : (row[column.id] as ReactNode)}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="text-center">
                  <CardDescription>{emptyMessage}</CardDescription>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>

      <CardFooter className="flex items-center justify-between">
        <div className="text-muted-foreground text-sm">
          Page {page} of {totalPages}
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage(page - 1)}
            disabled={page === 1 || loading}
          >
            Previous
          </Button>
          <div className="text-sm"></div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage(page + 1)}
            disabled={page === totalPages || loading}
          >
            Next
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
