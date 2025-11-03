import ContactDetails from "@/components/contact-details";
import { Header } from "@/components/header";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { contactsData } from "@/data/contactsData";
import { requireAuth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function Page({ params }: Readonly<{ params: Promise<{ id: string }> }>) {
  const user = await requireAuth();
  const { id } = await params;

  const selectedContact = contactsData.find((c) => c.id === Number(id));
  if (!selectedContact) redirect("/contact");

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <Header title="Contacts" subTitle={selectedContact.name} />
        <ContactDetails selectedContact={selectedContact} />
      </SidebarInset>
    </SidebarProvider>
  );
}
