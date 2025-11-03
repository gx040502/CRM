import { Header } from "@/components/header";
import Settings from "@/components/settings";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireAuth } from "@/lib/auth";

export default async function Page() {
  const user = await requireAuth();

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <Header title="Settings" />
        <Settings user={user} />
      </SidebarInset>
    </SidebarProvider>
  );
}
