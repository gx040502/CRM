import { getDealActivityList } from "@/app/actions/activities";
import { getContactList } from "@/app/actions/contacts";
import { getDeal, getDealCoreRelations } from "@/app/actions/deals";
import DealDetails from "@/components/deals/deal-details";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { Header } from "@/components/sidebar/header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireAuth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function Page({ params }: Readonly<{ params: Promise<{ id: string }> }>) {
  const user = await requireAuth();
  const { id } = await params;

  const deal = await getDeal(Number(id));
  if (!deal) redirect("/deals");

  const dealCoreRelations = await getDealCoreRelations(Number(id));
  if (!dealCoreRelations) redirect("/deals");

  const activityList = await getDealActivityList(Number(id));

  const contacts = await getContactList();
  const contactList = contacts.map((contact) => ({
    value: contact.id,
    label: contact.name,
  }));

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <Header title="Deals" subTitle={deal.name} />
        <DealDetails
          deal={deal}
          dealCoreRelations={dealCoreRelations}
          activityList={activityList}
          contactList={contactList}
          userId={user.id}
        />
      </SidebarInset>
    </SidebarProvider>
  );
}
