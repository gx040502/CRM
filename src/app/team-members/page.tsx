import { getSelectedCompany, getUserList } from "@/app/actions/user";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { Header } from "@/components/sidebar/header";
import UsersPage from "@/components/team-members/user-list";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireAuth } from "@/lib/auth";

export default async function Page() {
  const user = await requireAuth();

  const selectedCompany = await getSelectedCompany(user.company);
  const userList = await getUserList(selectedCompany);

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <Header title="Users" />
        <UsersPage userList={userList} />
      </SidebarInset>
    </SidebarProvider>
  );
}
