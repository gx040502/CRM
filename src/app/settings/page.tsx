import { getUserPass } from "@/app/actions/users";
import Settings from "@/components/settings";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { Header } from "@/components/sidebar/header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireAuth } from "@/lib/auth";

export default async function Page() {
  const user = await requireAuth();
  const userWithPass = await getUserPass(user.id);

  if (!userWithPass) {
    return <div>User not found.</div>;
  }

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <Header title="Settings" />
        <Settings user={userWithPass} />
      </SidebarInset>
    </SidebarProvider>
  );
}
