import { getCompaniesForContactForm } from "@/app/actions/contacts";
import ContactForm from "@/components/contacts/contact-form";
import { AppSidebarWrapper } from "@/components/sidebar/app-sidebar-wrapper";
import { Header } from "@/components/sidebar/header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireRoles } from "@/lib/auth";
import { UserRole } from "@/lib/types/prisma";

export default async function Page() {
  const user = await requireRoles([UserRole.MANAGER, UserRole.ADMIN, UserRole.MEMBER]);

  const companies = await getCompaniesForContactForm();
  const companyList = companies.map((company) => ({
    value: company.id,
    label: company.name,
  }));

  return (
    <SidebarProvider>
      <AppSidebarWrapper user={user} />
      <SidebarInset>
        <Header title="Contacts" subTitle="New" />
        <ContactForm companyList={companyList} />
      </SidebarInset>
    </SidebarProvider>
  );
}
