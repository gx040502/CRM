import { getDeal } from "@/app/actions/deals";
import DealDetails from "@/components/deals/deal-details";
import { Header } from "@/components/header";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireAuth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function Page({ params }: Readonly<{ params: Promise<{ id: string }> }>) {
  const user = await requireAuth();
  const { id } = await params;
  
  const selectedDeal = await getDeal(id);
  const mappedDeal = selectedDeal
    ? {
        ...selectedDeal,
        contact: selectedDeal.contact
          ? {
              ...selectedDeal.contact,
              phone: selectedDeal.contact.phone ?? undefined,
              email: selectedDeal.contact.email ?? undefined,
              linkedIn: selectedDeal.contact.linkedIn ?? undefined,
              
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
        <DealDetails selectedDeal={mappedDeal as any} />
      </SidebarInset>
    </SidebarProvider>
  );
}
