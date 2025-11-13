import { getContactList } from "@/app/actions/contacts";
import ContactList from "@/components/contacts/contact-list";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { Header } from "@/components/sidebar/header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireAuth } from "@/lib/auth";

export default async function Page() {
  const user = await requireAuth();
  const contactList = await getContactList();

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <Header title="Contacts" />
        <ContactList contactList={contactList} />
      </SidebarInset>
    </SidebarProvider>
  );
}
