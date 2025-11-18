import { getCompanyList } from "@/app/actions/companies";
import CompanyList from "@/components/companies/company-list";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { Header } from "@/components/sidebar/header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireRoles } from "@/lib/auth";
import { UserRole } from "@/lib/types/prisma";

export default async function Page() {
  const user = await requireRoles([UserRole.MANAGER, UserRole.ADMIN, UserRole.MEMBER]);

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
