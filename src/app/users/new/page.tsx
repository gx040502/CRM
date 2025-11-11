import { Header } from "@/components/header";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import UserForm from "@/components/users/user-form";
import { requireAuth } from "@/lib/auth";

export default async function Page() {
  const user = await requireAuth();

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <Header title="Users" subTitle="Add Users" />
        <UserForm />
      </SidebarInset>
    </SidebarProvider>
  );
}
