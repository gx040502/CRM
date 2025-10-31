import CompanyDetails from "@/components/company-details";
import { Header } from "@/components/header";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { companiesData } from "@/data/companiesData";
import { requireAuth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function Page({ params }: Readonly<{ params: Promise<{ id: string }> }>) {
  const user = await requireAuth();
  const { id } = await params;

  const selectedCompany = companiesData.find((c) => c.id === Number(id));
  if (!selectedCompany) redirect("/companies");

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <Header title="Companies" subTitle={selectedCompany.name} />
        <CompanyDetails selectedCompany={selectedCompany} />
      </SidebarInset>
    </SidebarProvider>
  );
}
