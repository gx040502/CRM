import { Header } from "@/components/header";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import UserDetails from "@/components/user-details";
import { usersData } from "@/data/usersData";
import { requireAuth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function Page({ params }: Readonly<{ params: Promise<{ id: string }> }>) {
  const user = await requireAuth();
  const { id } = await params;

  const selectedUser = usersData.find((u) => u.id === Number(id));
  if (!selectedUser) redirect("/users");

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <Header title="Users" subTitle={selectedUser.username} />
        <UserDetails selectedUser={selectedUser} />
      </SidebarInset>
    </SidebarProvider>
  );
}
