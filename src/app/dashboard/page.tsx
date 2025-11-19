import { getDashboardCardStats, getRevenueTimeSeriesData } from "@/app/actions/dashboard";
import Dashboard from "@/components/dashboards/dashboard";
import { AppSidebarWrapper } from "@/components/sidebar/app-sidebar-wrapper";
import { Header } from "@/components/sidebar/header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireRoles } from "@/lib/auth";
import { UserRole } from "@/lib/types/prisma";
import { getTodayEvents } from "@/app/actions/calendar";
import { getCompanyList } from "@/app/actions/companies";

export default async function Page() {
  const user = await requireRoles([UserRole.MANAGER, UserRole.ADMIN, UserRole.MEMBER]);

  const cardStats = await getDashboardCardStats();
  const revenueTimeSeriesData = await getRevenueTimeSeriesData();
  const todayEvents = await getTodayEvents();
  const companies=await getCompanyList()

  return (
    <SidebarProvider>
      <AppSidebarWrapper user={user} />
      <SidebarInset>
        <Header title="Dashboard" />
        <Dashboard cardStats={cardStats} revenueTimeSeriesData={revenueTimeSeriesData} todayEvents={todayEvents} companies={companies} />
      </SidebarInset>
    </SidebarProvider>
  );
}
