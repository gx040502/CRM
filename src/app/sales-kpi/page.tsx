import { getContactList } from "@/app/actions/contacts";
import { getDeals } from "@/app/actions/deals";
import SalesKPI from "@/components/dashboards/sales-kpi";
import { AppSidebarWrapper } from "@/components/sidebar/app-sidebar-wrapper";
import { Header } from "@/components/sidebar/header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireRoles } from "@/lib/auth";
import { UserRole } from "@/lib/types/prisma";

export default async function Page() {
  const user = await requireRoles([UserRole.MANAGER, UserRole.ADMIN]);

  const contacts = await getContactList();
  const deals = await getDeals(); 

  return (
    <SidebarProvider>
      <AppSidebarWrapper user={user} />
      <SidebarInset>
        <Header title="Sales KPI" />
        <SalesKPI contacts={contacts} deals={deals}  />
      </SidebarInset>
    </SidebarProvider>
  );
}
