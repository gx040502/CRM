import { getContactList } from "@/app/actions/contacts";
import DealForm from "@/components/deals/deal-form";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { Header } from "@/components/sidebar/header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireAuth } from "@/lib/auth";

export default async function Page() {
  const user = await requireAuth();

  const contacts = await getContactList();
  const contactList = contacts.map((contact) => ({
    value: contact.id,
    label: contact.name,
  }));

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <Header title="Deals" subTitle="Add Deal" />
        <DealForm contactList={contactList} />
      </SidebarInset>
    </SidebarProvider>
  );
}
