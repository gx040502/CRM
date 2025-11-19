import { getSelectedBusinessUnit } from "@/app/actions/settings";
import { Sidebar } from "@/components/ui/sidebar";
import { SessionUser } from "@/lib/auth";
import * as React from "react";
import { AppSidebar } from "./app-sidebar";

export async function AppSidebarWrapper({
  user,
  ...props
}: React.ComponentProps<typeof Sidebar> & {
  user: SessionUser;
}) {
  const selectedBusinessUnit = await getSelectedBusinessUnit(user.businessUnit);

  return <AppSidebar user={user} selectedBusinessUnit={selectedBusinessUnit} {...props} />;
}
