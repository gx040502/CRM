"use client";

import {
  AudioWaveform,
  Building2,
  Calendar,
  CircleDollarSign,
  Contact,
  GalleryVerticalEnd,
  Gauge,
  LayoutDashboard,
  User,
} from "lucide-react";
import * as React from "react";

import { NavMain } from "@/components/sidebar/nav-main";
import { NavUser } from "@/components/sidebar/nav-user";
import { TeamSwitcher } from "@/components/sidebar/team-switcher";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";
import { UserCompany } from "@/types/enums/user-company";

const data = {
  teams: [
    {
      name: UserCompany.ASPL,
      logo: AudioWaveform,
      plan: "Enterprise",
    },
    {
      name: UserCompany.PIXEVISION,
      logo: GalleryVerticalEnd,
      plan: "Startup",
    },
    {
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
  managers: [
    {
      title: "Sales KPI",
      url: "/sales-kpi",
      icon: Gauge,
    },
    {
      title: "Team Members",
      url: "/team-members",
      icon: User,
    },
  ],
};

export function AppSidebar({
  user,
  ...props
}: React.ComponentProps<typeof Sidebar> & {
  user: {
    id: string;
    username: string;
    email: string;
    role: string;
    company: keyof typeof UserCompany;
  };
}) {
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={data.teams} userCompany={user.company as UserCompany} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.workspace} label="Workspace" />
        <NavMain items={data.managers} label="Managers" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
