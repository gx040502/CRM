import { getGoogleEvents } from "@/app/actions/calendar";
import CalendarView from "@/components/calendar-view";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { Header } from "@/components/sidebar/header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireRoles } from "@/lib/auth";
import { UserRole } from "@/lib/types/prisma";

export default async function Page() {
  const user = await requireRoles([UserRole.MANAGER, UserRole.ADMIN, UserRole.MEMBER]);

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
