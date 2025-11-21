import { getUser, getUserCardStats, getUserTableData } from "@/app/actions/users";
import { AppSidebarWrapper } from "@/components/sidebar/app-sidebar-wrapper";
import { Header } from "@/components/sidebar/header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import UserDetails from "@/components/users/user-details";
import { requireRoles } from "@/lib/auth";
import { UserRole } from "@/lib/types/prisma";
import { redirect } from "next/navigation";

export default async function Page({ params }: Readonly<{ params: Promise<{ id: string }> }>) {
  const user = await requireRoles([UserRole.MANAGER, UserRole.ADMIN]);
  const { id } = await params;

  const cardStats = await getUserCardStats(id);
  const tableData = await getUserTableData(id);

  const selectedUser = await getUser(id);
  if (!selectedUser) redirect("/users");

  return (
    <SidebarProvider>
      <AppSidebarWrapper user={user} />
      <SidebarInset>
        <Header title="Users" subTitle={selectedUser.username} />
        <UserDetails
          user={user}
          selectedUser={selectedUser}
          cardStats={cardStats}
          tableData={tableData}
        />
      </SidebarInset>
    </SidebarProvider>
  );
}
