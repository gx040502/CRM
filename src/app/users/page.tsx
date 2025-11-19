import { getSelectedBusinessUnit } from "@/app/actions/settings";
import { getUserList } from "@/app/actions/users";
import { AppSidebarWrapper } from "@/components/sidebar/app-sidebar-wrapper";
import { Header } from "@/components/sidebar/header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import UsersPage from "@/components/users/user-list";
import { requireRoles } from "@/lib/auth";
import { UserRole } from "@/lib/types/prisma";
import { UserPreferences } from "@/types/user-preferences";

export default async function Page() {
  const user = await requireRoles([UserRole.MANAGER, UserRole.ADMIN]);
  const userLayouts = (user.preferences as UserPreferences)?.layouts;

  const selectedBusinessUnit = await getSelectedBusinessUnit(user.businessUnit);
  const userList = await getUserList(selectedBusinessUnit);

  return (
    <SidebarProvider>
      <AppSidebarWrapper user={user} />
      <SidebarInset>
        <Header title="Users" />
        <UsersPage userList={userList} userLayouts={userLayouts} />
      </SidebarInset>
    </SidebarProvider>
  );
}
