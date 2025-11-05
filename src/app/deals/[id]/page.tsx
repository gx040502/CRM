import DealDetails from "@/components/deals/deal-details";
import { Header } from "@/components/header";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireAuth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireAuth();
  const { id } = await params;

  const selectedDeal = await prisma.deal.findUnique({
    where: { id: Number(id) },
    include: {
      contact: {
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          linkedIn: true,
          company: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
      user: {
        select: {
          id: true,
          username: true,
          email: true,
          role: true,
          company: true,
        },
      },
    },
  });
  const mappedDeal = selectedDeal
    ? {
        ...selectedDeal,
        contact: selectedDeal.contact
          ? {
              ...selectedDeal.contact,
              phone: selectedDeal.contact.phone ?? undefined,
              email: selectedDeal.contact.email ?? undefined,
            }
          : null,
      }
    : null;

  if (!mappedDeal) redirect("/pipeline");

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <Header title="Pipeline" subTitle={mappedDeal.name} />
        <DealDetails selectedDeal={mappedDeal} />
      </SidebarInset>
    </SidebarProvider>
  );
}
