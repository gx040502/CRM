import { getContact } from "@/app/actions/contacts";
import ContactDetails from "@/components/contacts/contact-details";
import { Header } from "@/components/header";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireAuth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function Page({ params }: Readonly<{ params: Promise<{ id: string }> }>) {
  const user = await requireAuth();
  const { id } = await params;

  const contact = await getContact(Number(id));
  if (!contact) redirect("/contact");

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <Header title="Contacts" subTitle={contact.name} />
        <ContactDetails contact={contact} />
      </SidebarInset>
    </SidebarProvider>
  );
}
