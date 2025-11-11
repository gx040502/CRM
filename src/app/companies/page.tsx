import { getCompanyList } from "@/app/actions/companies";
import CompanyList from "@/components/companies/company-list";
import { Header } from "@/components/header";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireAuth } from "@/lib/auth";

export default async function Page() {
  const user = await requireAuth();
  const companyList = await getCompanyList();

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <Header title="Companies" />
        <CompanyList companyList={companyList} />
      </SidebarInset>
    </SidebarProvider>
  );
}
