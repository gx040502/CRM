import { getSelectedOrganisation } from "@/app/actions/settings";
import { User as UserType } from "@/app/actions/users";
import { Sidebar } from "@/components/ui/sidebar";
import * as React from "react";
import { AppSidebar } from "./app-sidebar";

export async function AppSidebarWrapper({
  user,
  ...props
}: React.ComponentProps<typeof Sidebar> & {
  user: UserType;
}) {
  const selectedOrganisation = await getSelectedOrganisation(user.company);

  return <AppSidebar user={user} selectedOrganisation={selectedOrganisation} {...props} />;
}
