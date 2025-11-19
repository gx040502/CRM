"use client";

import { setSelectedOrganisation } from "@/app/actions/settings";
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
import { UserCompany } from "@/lib/types/prisma";
import { ChevronsUpDown } from "lucide-react";
import { useState } from "react";

export function OrganisationSwitcher({
  organisations,
  selectedOrganisation,
}: Readonly<{
  organisations: {
    id: UserCompany;
    name: string;
    logo: React.ElementType;
    plan: string;
  }[];
  selectedOrganisation: UserCompany;
}>) {
  const { isMobile } = useSidebar();

  const initialOrganisation =
    organisations.find((org) => org.id === selectedOrganisation) ?? organisations[0];

  const [activeOrganisation, setActiveOrganisation] = useState(initialOrganisation);

  const handleTeamChange = async (organisation: (typeof organisations)[0]) => {
    setActiveOrganisation(organisation);
    await setSelectedOrganisation(organisation.id as UserCompany);
  };

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg">
                <activeOrganisation.logo className="size-4" />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <div className="truncate font-medium">{activeOrganisation.name}</div>
                <div className="truncate text-xs">{activeOrganisation.plan}</div>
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
              Organisations
            </DropdownMenuLabel>
            {organisations.map((organisation) => (
              <DropdownMenuItem
                key={organisation.name}
                onClick={() => handleTeamChange(organisation)}
                className="gap-2 p-2"
              >
                <div className="flex size-6 items-center justify-center rounded-md border">
                  <organisation.logo className="size-3.5 shrink-0" />
                </div>
                {organisation.name}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
