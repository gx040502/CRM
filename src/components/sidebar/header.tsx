"use client";

import { updateUserPreferences } from "@/app/actions/settings";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export function Header({
  title,
  subTitle,
}: Readonly<{
  title: string;
  subTitle?: string;
}>) {
  const { theme, setTheme } = useTheme();
  // const [mounted, setMounted] = useState(false);

  // useEffect(() => {
  //   setMounted(true);
  // }, []);

  const toggleTheme = async () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);

    try {
      await updateUserPreferences({ theme: newTheme });
    } catch (error) {
      console.error("Error saving theme preference:", error);
    }
  };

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
      <div className="ml-auto px-4">
        <Button variant="outline" size="icon" onClick={toggleTheme}>
          {/* Only render theme-dependent icon after mount to avoid SSR hydration mismatch */}
          {/* {mounted ? (theme === "dark" ? <Moon /> : <Sun />) : <Sun />} */}
                    {theme === "dark" ? <Moon /> : <Sun />}

        </Button>
      </div>
    </header>
  );
}
