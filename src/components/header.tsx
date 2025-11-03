"use client";

import { Button } from "@/components/ui/button";
import { Separator } from "@radix-ui/react-separator";
import { PlusIcon } from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "./ui/breadcrumb";
import { SidebarTrigger } from "./ui/sidebar";

export function Header({
  title,
  subTitle,
  buttonText,
}: Readonly<{
  title: string;
  subTitle?: string;
  buttonText?: string;
}>) {
  const convertToUrl = (str: string) => `/${str.toLowerCase().trim().replaceAll(" ", "-")}`;

  return (
    <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
      <div className="flex items-center gap-2 px-4">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem className="hidden md:block">
              <BreadcrumbLink href={`${convertToUrl(title)}`}>{title}</BreadcrumbLink>
            </BreadcrumbItem>
            {subTitle && (
              <>
                <BreadcrumbSeparator className="hidden md:block" />
                <BreadcrumbItem>
                  <BreadcrumbLink href="#">{subTitle}</BreadcrumbLink>
                </BreadcrumbItem>
              </>
            )}
          </BreadcrumbList>
        </Breadcrumb>
      </div>
      {buttonText && (
        <div className="ml-auto px-4 text-sm">
          <Button variant="outline">
            <PlusIcon className="h-4 w-4" />
            {buttonText}
          </Button>
        </div>
      )}
    </header>
  );
}
