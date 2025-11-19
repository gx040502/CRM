import { getCompanyList } from "@/app/actions/companies";
import CompanyList from "@/components/companies/company-list";
import { AppSidebarWrapper } from "@/components/sidebar/app-sidebar-wrapper";
import { Header } from "@/components/sidebar/header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireRoles } from "@/lib/auth";
import { UserRole } from "@/lib/types/prisma";
import { UserPreferences } from "@/types/user-preferences";

export default async function Page() {
  const user = await requireRoles([UserRole.MANAGER, UserRole.ADMIN, UserRole.MEMBER]);
  const userLayouts = (user.preferences as UserPreferences)?.layouts;

  const companyList = await getCompanyList();

  return (
    <SidebarProvider>
      <AppSidebarWrapper user={user} />
      <SidebarInset>
        <Header title="Companies" />
        <CompanyList companyList={companyList} userLayouts={userLayouts} />
      </SidebarInset>
    </SidebarProvider>
  );
}
