import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { Header } from "@/components/sidebar/header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import UserForm from "@/components/users/user-form";
import { requireRoles } from "@/lib/auth";
import { UserRole } from "@/lib/types/prisma";

export default async function Page() {
  const user = await requireRoles([UserRole.MANAGER, UserRole.ADMIN]);

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <Header title="Team Members" subTitle="Add Users" />
        <UserForm />
      </SidebarInset>
    </SidebarProvider>
  );
}
