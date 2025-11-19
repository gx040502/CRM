import { getCompanyActivityList } from "@/app/actions/activities";
import { getCompany, getCompanyCoreRelations } from "@/app/actions/companies";
import CompanyDetails from "@/components/companies/company-details";
import { AppSidebarWrapper } from "@/components/sidebar/app-sidebar-wrapper";
import { Header } from "@/components/sidebar/header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireRoles } from "@/lib/auth";
import { UserRole } from "@/lib/types/prisma";
import { redirect } from "next/navigation";

export default async function Page({ params }: Readonly<{ params: Promise<{ id: string }> }>) {
  const user = await requireRoles([UserRole.MANAGER, UserRole.ADMIN, UserRole.MEMBER]);
  const { id } = await params;

  const company = await getCompany(Number(id));
  if (!company) redirect("/companies");

  const companyCoreRelations = await getCompanyCoreRelations(Number(id));
  if (!companyCoreRelations) redirect("/companies");

  const activityList = await getCompanyActivityList(Number(id));

  return (
    <SidebarProvider>
      <AppSidebarWrapper user={user} />
      <SidebarInset>
        <Header title="Companies" subTitle={company.name} />
        <CompanyDetails
          company={company}
          companyCoreRelations={companyCoreRelations}
          activityList={activityList}
          user={user}
        />
      </SidebarInset>
    </SidebarProvider>
  );
}
