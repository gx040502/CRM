import { Header } from "@/components/header";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import UserDetails from "@/components/user-details";
import { requireAuth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireAuth();
  const { id } = await params;

  const selectedUser = await prisma.user.findUnique({
    where: { id },
  });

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

