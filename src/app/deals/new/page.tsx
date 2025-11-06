import { getContactList } from "@/app/actions/contacts";
import AddDeals from "@/components/deals/deal-new";
import { Header } from "@/components/header";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireAuth } from "@/lib/auth";

export default async function Page() {
  const user = await requireAuth();
  const contactList = await getContactList();
  const contactOptions = contactList.map((contact) => ({
    value: String(contact.id),
    label: contact.name,
  }));


  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <Header title="Pipeline" subTitle="Add Deal" />
        <AddDeals user={user} contactOptions={contactOptions} />
      </SidebarInset>
    </SidebarProvider>
  );
}
