import { getSelectedCompany, getUserList } from "@/app/actions/users";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { Header } from "@/components/sidebar/header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import UsersPage from "@/components/users/user-list";
import { requireAuth } from "@/lib/auth";

export default async function Page() {
  const user = await requireAuth();

  const selectedCompany = await getSelectedCompany(user.company);
  const userList = await getUserList(selectedCompany);

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <Header title="Team Members" />
        <UsersPage userList={userList} />
      </SidebarInset>
    </SidebarProvider>
  );
}
