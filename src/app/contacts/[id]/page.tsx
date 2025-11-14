import { getContactActivityList } from "@/app/actions/activities";
import {
  getCompaniesForContactForm,
  getContact,
  getContactCoreRelations,
} from "@/app/actions/contacts";
import ContactDetails from "@/components/contacts/contact-details";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { Header } from "@/components/sidebar/header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireAuth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function Page({ params }: Readonly<{ params: Promise<{ id: string }> }>) {
  const user = await requireAuth();
  const { id } = await params;

  const contact = await getContact(Number(id));
  if (!contact) redirect("/contacts");

  const contactCoreRelations = await getContactCoreRelations(Number(id));
  if (!contactCoreRelations) redirect("/contacts");

  const activityList = await getContactActivityList(Number(id));

  const companies = await getCompaniesForContactForm();
  const companyList = companies.map((company) => ({
    value: company.id,
    label: company.name,
  }));

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <Header title="Contacts" subTitle={contact.name} />
        <ContactDetails
          contact={contact}
          contactCoreRelations={contactCoreRelations}
          activityList={activityList}
          companyList={companyList}
          userId={user.id}
        />
      </SidebarInset>
    </SidebarProvider>
  );
}
