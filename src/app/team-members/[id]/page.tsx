import { getUser, getUserCardStats, getUserTableData } from "@/app/actions/user";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { Header } from "@/components/sidebar/header";
import UserDetails from "@/components/team-members/user-details";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireAuth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function Page({ params }: Readonly<{ params: Promise<{ id: string }> }>) {
  const user = await requireAuth();
  const { id } = await params;

  const cardStats = await getUserCardStats(id);
  const tableData = await getUserTableData(id);

  const selectedUser = await getUser(id);
  if (!selectedUser) redirect("/team-members");

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <Header title="Users" subTitle={selectedUser.username} />
        <UserDetails selectedUser={selectedUser} cardStats={cardStats} tableData={tableData} />
      </SidebarInset>
    </SidebarProvider>
  );
}
