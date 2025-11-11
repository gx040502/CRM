import { getDashboardCardStats, getRevenueTimeSeriesData } from "@/app/actions/dashboard";
import Dashboard from "@/components/dashboards/dashboard";
import { Header } from "@/components/header";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireAuth } from "@/lib/auth";

export default async function Page() {
  const user = await requireAuth();
  const cardStats = await getDashboardCardStats();
  const revenueTimeSeriesData = await getRevenueTimeSeriesData();

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <Header title="Dashboard" />
        <Dashboard cardStats={cardStats} revenueTimeSeriesData={revenueTimeSeriesData} />
      </SidebarInset>
    </SidebarProvider>
  );
}
