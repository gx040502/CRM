import AccountDetails from "@/components/settings/account-details";
import { AppSidebarWrapper } from "@/components/sidebar/app-sidebar-wrapper";
import { Header } from "@/components/sidebar/header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireAuth } from "@/lib/auth";
import { getGeminiKey } from "../actions/settings";

export default async function Page() {
  const user = await requireAuth();
  const geminiKey = await getGeminiKey(user.id);

  return (
    <SidebarProvider>
      <AppSidebarWrapper user={user} />
      <SidebarInset>
        <Header title="Settings" />
        <AccountDetails user={user} geminiKey={geminiKey} />
      </SidebarInset>
    </SidebarProvider>
  );
}
