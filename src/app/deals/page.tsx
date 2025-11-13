import { getDeals } from "@/app/actions/deals";
import DealList from "@/components/deals/deal-list";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { Header } from "@/components/sidebar/header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireAuth } from "@/lib/auth";

export default async function Page() {
  const user = await requireAuth();
  const dealList = await getDeals();

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset className="overflow-x-hidden">
        <Header title="Deals" />
        <DealList dealList={dealList} />
      </SidebarInset>
    </SidebarProvider>
  );
}
