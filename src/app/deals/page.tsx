import { getDeals } from "@/app/actions/deals";
import { getSelectedBusinessUnit } from "@/app/actions/settings";
import DealList from "@/components/deals/deal-list";
import { AppSidebarWrapper } from "@/components/sidebar/app-sidebar-wrapper";
import { Header } from "@/components/sidebar/header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireRoles } from "@/lib/auth";
import { UserRole } from "@/lib/types/prisma";
import { UserPreferences } from "@/types/user-preferences";

export default async function Page() {
  const user = await requireRoles([UserRole.MANAGER, UserRole.ADMIN, UserRole.MEMBER]);
  const userLayouts = (user.preferences as UserPreferences)?.layouts;

  const selectedBusinessUnit = await getSelectedBusinessUnit(user.businessUnit);
  const dealList = await getDeals(selectedBusinessUnit);

  return (
    <SidebarProvider>
      <AppSidebarWrapper user={user} />
      <SidebarInset className="overflow-hidden">
        <Header title="Deals" />
        <DealList dealList={dealList} userLayouts={userLayouts} />
      </SidebarInset>
    </SidebarProvider>
  );
}
