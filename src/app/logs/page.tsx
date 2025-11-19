import LogList from "@/components/log-list";
import { AppSidebarWrapper } from "@/components/sidebar/app-sidebar-wrapper";
import { Header } from "@/components/sidebar/header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireRoles } from "@/lib/auth";
import { UserRole } from "@/lib/types/prisma";
import { getLogList } from "../actions/logs";
import { getSelectedOrganisation } from "../actions/settings";

export default async function Page() {
  const user = await requireRoles([UserRole.MANAGER, UserRole.ADMIN]);
  const selectedOrganisation = await getSelectedOrganisation(user.company);

  const logList = await getLogList(selectedOrganisation);

  return (
    <SidebarProvider>
      <AppSidebarWrapper user={user} />
      <SidebarInset>
        <Header title="System Logs" />
        <LogList logList={logList} />
      </SidebarInset>
    </SidebarProvider>
  );
}
