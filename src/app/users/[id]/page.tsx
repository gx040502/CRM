import { getUser, getUserCardStats, getUserTableData } from "@/app/actions/users";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { Header } from "@/components/sidebar/header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import UserDetails from "@/components/users/user-details";
import { requireAuth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function Page({ params }: Readonly<{ params: Promise<{ id: string }> }>) {
  const user = await requireAuth();
  const { id } = await params;

  const cardStats = await getUserCardStats(id);
  const tableData = await getUserTableData(id);

  const selectedUser = await getUser(id);
  if (!selectedUser) redirect("/users");

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <Header title="Team Members" subTitle={selectedUser.username} />
        <UserDetails selectedUser={selectedUser} cardStats={cardStats} tableData={tableData} />
      </SidebarInset>
    </SidebarProvider>
  );
}
