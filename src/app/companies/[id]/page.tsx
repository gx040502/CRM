import { getCompanyActivityList } from "@/app/actions/activities";
import { getCompany, getCompanyCoreRelations } from "@/app/actions/companies";
import CompanyDetails from "@/components/companies/company-details";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { Header } from "@/components/sidebar/header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireAuth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function Page({ params }: Readonly<{ params: Promise<{ id: string }> }>) {
  const user = await requireAuth();
  const { id } = await params;

  const company = await getCompany(Number(id));
  if (!company) redirect("/companies");

  const companyCoreRelations = await getCompanyCoreRelations(Number(id));
  if (!companyCoreRelations) redirect("/companies");

  const activityList = await getCompanyActivityList(Number(id));

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <Header title="Companies" subTitle={company.name} />
        <CompanyDetails
          company={company}
          companyCoreRelations={companyCoreRelations}
          activityList={activityList}
          userId={user.id}
        />
      </SidebarInset>
    </SidebarProvider>
  );
}
