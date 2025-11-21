import { getContactList } from "@/app/actions/contacts";
import { getDeals } from "@/app/actions/deals";
import { getSelectedBusinessUnit } from "@/app/actions/settings";
import SalesKPI from "@/components/dashboards/sales-kpi";
import { AppSidebarWrapper } from "@/components/sidebar/app-sidebar-wrapper";
import { Header } from "@/components/sidebar/header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireRoles } from "@/lib/auth";
import { UserRole } from "@/lib/types/prisma";
import { getUserList } from "../actions/users";

export default async function Page() {
  const user = await requireRoles([UserRole.MANAGER, UserRole.ADMIN]);
  const selectedBusinessUnit = await getSelectedBusinessUnit(user.businessUnit);
  const contacts = await getContactList(selectedBusinessUnit);
  const deals = await getDeals(selectedBusinessUnit);
  const userLists = await getUserList(selectedBusinessUnit);

  return (
    <SidebarProvider>
      <AppSidebarWrapper user={user} />
      <SidebarInset>
        <Header title="Sales KPI" />
        <SalesKPI contacts={contacts} deals={deals} userLists={userLists} />
      </SidebarInset>
    </SidebarProvider>
  );
}
