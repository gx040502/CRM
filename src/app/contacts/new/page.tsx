import { getCompaniesForContactForm } from "@/app/actions/contacts";
import ContactForm from "@/components/contacts/contact-form";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { Header } from "@/components/sidebar/header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireAuth } from "@/lib/auth";

export default async function Page() {
  const user = await requireAuth();

  const companies = await getCompaniesForContactForm();
  const companyList = companies.map((company) => ({
    value: company.id,
    label: company.name,
  }));

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <Header title="Contacts" subTitle="New" />
        <ContactForm companyList={companyList} />
      </SidebarInset>
    </SidebarProvider>
  );
}
