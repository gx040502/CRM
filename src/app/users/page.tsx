import { getUserList } from "@/app/actions/user";
import { Header } from "@/components/header";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import UsersPage from "@/components/users/user-list";
import { requireAuth } from "@/lib/auth";

export default async function Page() {
  const user = await requireAuth();
  const buttonData = {
    title: "Add User",
    url: "/users/new",
  };

  const userList = await getUserList();

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <Header title="Users" buttonData={buttonData} />
        <UsersPage userList={userList} />
      </SidebarInset>
    </SidebarProvider>
  );
}
