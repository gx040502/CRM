import { getContactList } from "@/app/actions/contacts";
import { getDeals } from "@/app/actions/deals";
import SalesKPI from "@/components/dashboards/sales-kpi";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { Header } from "@/components/sidebar/header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireAuth } from "@/lib/auth";

export default async function Page() {
  const user = await requireAuth();
  const contacts = await getContactList();
  const deals = await getDeals();

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <Header title="Sales KPI" />
        <SalesKPI contacts={contacts} deals={deals} />
      </SidebarInset>
    </SidebarProvider>
  );
}
