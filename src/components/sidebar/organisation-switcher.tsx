"use client";

import { setSelectedBusinessUnit } from "@/app/actions/settings";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { BusinessUnit, UserRole } from "@/lib/types/prisma";
import { ChevronsUpDown, User } from "lucide-react";
import { useState } from "react";

export function OrganisationSwitcher({
  businessUnits,
  selectedBusinessUnit,
  user,
}: Readonly<{
  businessUnits: {
    id: BusinessUnit;
    name: string;
    logo: React.ElementType;
    plan: string;
  }[];
  selectedBusinessUnit: BusinessUnit;
  user: { role: UserRole };
}>) {
  const { isMobile } = useSidebar();

  const initialOrganisation =
    businessUnits.find((org) => org.id === selectedBusinessUnit) ?? businessUnits[0];

  const [activeBusinessUnit, setActiveBusinessUnit] = useState(initialOrganisation);

  const handleTeamChange = async (organisation: (typeof businessUnits)[0]) => {
    if (user.role !== UserRole.ADMIN) return; // extra safety
    setActiveBusinessUnit(organisation);
    await setSelectedBusinessUnit(organisation.id as BusinessUnit);
  };

  const isAdmin = user.role === UserRole.ADMIN;

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        {isAdmin ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <SidebarMenuButton
                size="lg"
                className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
              >
                <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg">
                  <activeBusinessUnit.logo className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <div className="truncate font-medium">{activeBusinessUnit.name}</div>
                  <div className="truncate text-xs">{activeBusinessUnit.plan}</div>
                </div>
                <ChevronsUpDown className="ml-auto" />
              </SidebarMenuButton>
            </DropdownMenuTrigger>

            <DropdownMenuContent
              className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
              align="start"
              side={isMobile ? "bottom" : "right"}
              sideOffset={4}
            >
              <DropdownMenuLabel className="text-muted-foreground text-xs">
                Business Unit
              </DropdownMenuLabel>

              {businessUnits.map((businessUnit) => (
                <DropdownMenuItem
                  key={businessUnit.id}
                  onClick={() => handleTeamChange(businessUnit)}
                  className="gap-2 p-2"
                >
                  <div className="flex size-6 items-center justify-center rounded-md border">
                    <businessUnit.logo className="size-3.5 shrink-0" />
                  </div>
                  {businessUnit.name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <SidebarMenuButton size="lg" className="opacity-80">
            <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg">
              <activeBusinessUnit.logo className="size-4" />
            </div>
            <div className="grid flex-1 text-left text-sm leading-tight">
              <div className="truncate font-medium">{activeBusinessUnit.name}</div>
              <div className="truncate text-xs">{activeBusinessUnit.plan}</div>
            </div>
          </SidebarMenuButton>
        )}
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
