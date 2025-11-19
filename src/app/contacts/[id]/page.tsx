import { getContactActivityList } from "@/app/actions/activities";
import {
  getCompaniesForContactForm,
  getContact,
  getContactCoreRelations,
} from "@/app/actions/contacts";
import ContactDetails from "@/components/contacts/contact-details";
import { AppSidebarWrapper } from "@/components/sidebar/app-sidebar-wrapper";
import { Header } from "@/components/sidebar/header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireRoles } from "@/lib/auth";
import { UserRole } from "@/lib/types/prisma";
import { redirect } from "next/navigation";

export default async function Page({ params }: Readonly<{ params: Promise<{ id: string }> }>) {
  const user = await requireRoles([UserRole.MANAGER, UserRole.ADMIN, UserRole.MEMBER]);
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
      <AppSidebarWrapper user={user} />
      <SidebarInset>
        <Header title="Contacts" subTitle={contact.name} />
        <ContactDetails
          contact={contact}
          contactCoreRelations={contactCoreRelations}
          activityList={activityList}
          companyList={companyList}
          user={user}
        />
      </SidebarInset>
    </SidebarProvider>
  );
}
