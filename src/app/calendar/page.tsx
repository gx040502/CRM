import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { Header } from "@/components/sidebar/header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireAuth } from "@/lib/auth";
import { getGoogleEvents } from "@/app/actions/calendar";
import CalendarView from "@/components/calendar-view";

export default async function Page() {
  const user = await requireAuth();
  const events = await getGoogleEvents();

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <Header title="Calendar" />
        <CalendarView events={events} />
      </SidebarInset>
    </SidebarProvider>
  );
}
