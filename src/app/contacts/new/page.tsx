import { getCompaniesForContactForm } from "@/app/actions/contacts";
import ContactNew from "@/components/contacts/contact-new";
import { Header } from "@/components/header";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireAuth } from "@/lib/auth";

export default async function Page() {
  const user = await requireAuth();

  const companies = await getCompaniesForContactForm();
  const companyOptions = companies.map((company) => ({
    value: company.id.toString(),
    label: company.name,
  }));

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <Header title="Contacts" subTitle="New" />
        <ContactNew companyOptions={companyOptions} />
      </SidebarInset>
    </SidebarProvider>
  );
}
