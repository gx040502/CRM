import { Header } from "@/components/header";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import UsersPage from "@/components/user";
import { requireAuth } from "@/lib/auth";
import prisma from "@/lib/prisma";

export default async function Page() {
  const user = await requireAuth();
  const users = await prisma.user.findMany({
    select: {
      id: true,
      username: true,
      email: true,
      role: true,
      company: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <Header title="Users"  />
        <UsersPage usersData={users} />;
      </SidebarInset>
    </SidebarProvider>
  );
}
