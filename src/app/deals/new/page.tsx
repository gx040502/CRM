import AddDeals from "@/components/deals/deal-new";
import { Header } from "@/components/header";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireAuth } from "@/lib/auth";
import prisma from "@/lib/prisma";

export default async function Page() {
  const user = await requireAuth();
  const userWithContacts = await prisma.user.findUnique({
    where: { email: user.email },
    include: {
      contacts: {
        select: {
          id: true,
          name: true,
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  const userContacts = userWithContacts?.contacts ?? [];

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <Header title="Pipeline" subTitle="Add Deal" />
        <AddDeals user={user} userContacts={userContacts} />
      </SidebarInset>
    </SidebarProvider>
  );
}
