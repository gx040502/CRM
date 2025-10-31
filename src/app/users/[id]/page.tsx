import UserDetails from "@/components/user-details";
import { Header } from "@/components/header";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireAuth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { usersData } from "@/data/usersData";

export default async function Page({ params }: Readonly<{ params: Promise<{ id: string }> }>) {
  const currentUser = await requireAuth();
  const { id } = await params;

  const user = usersData.find((u) => u.id === Number(id));
  if (!user) redirect("/users");

  return (
    <SidebarProvider>
      <AppSidebar user={currentUser} />
      <SidebarInset>
        <Header title="Users" subTitle={user.name} />
        <UserDetails user={user} />
      </SidebarInset>
    </SidebarProvider>
  );
}


