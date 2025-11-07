import { getDeals } from "@/app/actions/deals";
import DealList from "@/components/deals/deal-list";
import { Header } from "@/components/header";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireAuth } from "@/lib/auth";

export default async function Page() {
  const user = await requireAuth();
  const buttonData = {
    title: "Add Deal",
    url: "/deals/new",
  };

  const dealList = await getDeals();

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <Header title="Deals" buttonData={buttonData} />
        <DealList dealList={dealList} />
      </SidebarInset>
    </SidebarProvider>
  );
}
