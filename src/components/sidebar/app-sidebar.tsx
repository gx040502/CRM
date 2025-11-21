"use client";

import { NavMain } from "@/components/sidebar/nav-main";
import { NavUser } from "@/components/sidebar/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";
import { SessionUser } from "@/lib/auth";
import { BusinessUnit as BusinessUnitType } from "@/lib/types/prisma";
import { isManagerOrAdmin } from "@/lib/utils";
import { BusinessUnitEnum } from "@/types/enums/business-unit";
import {
  AudioWaveform,
  Building2,
  Calendar,
  CircleDollarSign,
  Contact,
  GalleryVerticalEnd,
  Gauge,
  LayoutDashboard,
  Logs,
  User,
} from "lucide-react";
import * as React from "react";
import { OrganisationSwitcher } from "./organisation-switcher";

const data = {
  businessUnits: [
    {
      id: BusinessUnitType.ASPL_DIGITALISATION,
      name: BusinessUnitEnum.ASPL_DIGITALISATION,
      logo: AudioWaveform,
      plan: "Enterprise",
    },
    {
      id: BusinessUnitType.ASPL_AUTOMATION,
      name: BusinessUnitEnum.ASPL_AUTOMATION,
      logo: AudioWaveform,
      plan: "Enterprise",
    },
    {
      id: BusinessUnitType.ASPL_ELECTRIFICATION,
      name: BusinessUnitEnum.ASPL_ELECTRIFICATION,
      logo: AudioWaveform,
      plan: "Enterprise",
    },
    {
      id: BusinessUnitType.PIXEVISION,
      name: BusinessUnitEnum.PIXEVISION,
      logo: GalleryVerticalEnd,
      plan: "Startup",
    },
    {
      id: BusinessUnitType.OPENRE,
      name: BusinessUnitEnum.OPENRE,
      logo: GalleryVerticalEnd,
      plan: "Startup",
    },
  ],
  workspace: [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      title: "Contacts",
      url: "/contacts",
      icon: Contact,
    },
    {
      title: "Companies",
      url: "/companies",
      icon: Building2,
    },
    {
      title: "Sales Activites",
      url: "#",
      icon: CircleDollarSign,
      isActive: true,
      items: [
        {
          title: "Deals",
          url: "/deals",
        },
        {
          title: "Tasks",
          url: "/tasks",
        },
      ],
    },
    {
      title: "Calendar",
      url: "/calendar",
      icon: Calendar,
    },
  ],
  manager: [
    {
      title: "Sales KPI",
      url: "/sales-kpi",
      icon: Gauge,
    },
    {
      title: "Team Members",
      url: "/users",
      icon: User,
    },
    {
      title: "System Logs",
      url: "/logs",
      icon: Logs,
    },
  ],
};

export function AppSidebar({
  user,
  selectedBusinessUnit,
  ...props
}: React.ComponentProps<typeof Sidebar> & {
  user: SessionUser;
  selectedBusinessUnit: BusinessUnitType;
}) {
  const isPrivilegedUser = isManagerOrAdmin(user.role);

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <OrganisationSwitcher
          user={user}
          businessUnits={data.businessUnits}
          selectedBusinessUnit={selectedBusinessUnit}
        />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.workspace} label="Workspace" />
        {isPrivilegedUser && <NavMain items={data.manager} label="Manager" />}
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
