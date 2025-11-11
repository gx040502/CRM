import { getCompanyActivityList } from "@/app/actions/activity";
import { getCompany } from "@/app/actions/companies";
import CompanyDetails from "@/components/companies/company-details";
import { Header } from "@/components/header";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireAuth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function Page({ params }: Readonly<{ params: Promise<{ id: string }> }>) {
  const user = await requireAuth();
  const { id } = await params;

  const company = await getCompany(Number(id));
  if (!company) redirect("/companies");

  const activityList = await getCompanyActivityList(Number(id));

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <Header title="Companies" subTitle={company.name} />
        <CompanyDetails company={company} activityList={activityList} />
      </SidebarInset>
    </SidebarProvider>
  );
}
