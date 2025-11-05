import { Header } from "@/components/header";
import SalesKPI from "@/components/sales-kpi";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireAuth } from "@/lib/auth";
import { getContactList } from "../actions/contacts";
import { getDeals } from "../actions/deals";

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
