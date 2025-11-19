"use client";

import { User as UserType } from "@/app/actions/users";
import { NavMain } from "@/components/sidebar/nav-main";
import { NavUser } from "@/components/sidebar/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";
import { UserCompany as UserCompanyType } from "@/lib/types/prisma";
import { isManagerOrAdmin } from "@/lib/utils";
import { UserCompany } from "@/types/enums/user-company";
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
  organisations: [
    {
      id: UserCompanyType.ASPL,
      name: UserCompany.ASPL,
      logo: AudioWaveform,
      plan: "Enterprise",
    },
    {
      id: UserCompanyType.PIXEVISION,
      name: UserCompany.PIXEVISION,
      logo: GalleryVerticalEnd,
      plan: "Startup",
    },
    {
      id: UserCompanyType.OPENRE,
      name: UserCompany.OPENRE,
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
  selectedOrganisation,
  ...props
}: React.ComponentProps<typeof Sidebar> & {
  user: UserType;
  selectedOrganisation: UserCompanyType;
}) {
  const isPrivilegedUser = isManagerOrAdmin(user.role);

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <OrganisationSwitcher
          organisations={data.organisations}
          selectedOrganisation={selectedOrganisation}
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
