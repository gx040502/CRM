import { getDealActivityList } from "@/app/actions/activity";
import { getDeal } from "@/app/actions/deals";
import DealDetails from "@/components/deals/deal-details";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { Header } from "@/components/sidebar/header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireAuth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function Page({ params }: Readonly<{ params: Promise<{ id: string }> }>) {
  const user = await requireAuth();
  const { id } = await params;

  const selectedDeal = await getDeal(Number(id));
  if (!selectedDeal) redirect("/deals");

  const activityList = await getDealActivityList(Number(id));

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <Header title="Deals" subTitle={selectedDeal.name} />
        <DealDetails selectedDeal={selectedDeal} activityList={activityList} />
      </SidebarInset>
    </SidebarProvider>
  );
}
