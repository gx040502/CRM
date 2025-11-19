import { getLogList } from "@/app/actions/logs";
import { getSelectedBusinessUnit } from "@/app/actions/settings";
import LogList from "@/components/logs/log-list";
import { AppSidebarWrapper } from "@/components/sidebar/app-sidebar-wrapper";
import { Header } from "@/components/sidebar/header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireRoles } from "@/lib/auth";
import { UserRole } from "@/lib/types/prisma";

export default async function Page() {
  const user = await requireRoles([UserRole.MANAGER, UserRole.ADMIN]);
  const selectedBusinessUnit = await getSelectedBusinessUnit(user.businessUnit);

  const logList = await getLogList(selectedBusinessUnit);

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
