import { getContactList } from "@/app/actions/contacts";
import ContactList from "@/components/contacts/contact-list";
import { Header } from "@/components/header";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireAuth } from "@/lib/auth";

export default async function Page() {
  const user = await requireAuth();
  const buttonData = {
    title: "Add Contact",
    url: "/contacts/new",
  };

  const contactList = await getContactList();

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <Header title="Contacts" buttonData={buttonData} />
        <ContactList contactList={contactList} />
      </SidebarInset>
    </SidebarProvider>
  );
}
