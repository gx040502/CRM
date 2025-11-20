import { getDealActivityList } from "@/app/actions/activities";
import { getContactList } from "@/app/actions/contacts";
import { getDeal, getDealCoreRelations } from "@/app/actions/deals";
import { getSelectedBusinessUnit } from "@/app/actions/settings";
import { getUserList } from "@/app/actions/users";
import DealDetails from "@/components/deals/deal-details";
import { AppSidebarWrapper } from "@/components/sidebar/app-sidebar-wrapper";
import { Header } from "@/components/sidebar/header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireRoles } from "@/lib/auth";
import { UserRole } from "@/lib/types/prisma";
import { redirect } from "next/navigation";

export default async function Page({ params }: Readonly<{ params: Promise<{ id: string }> }>) {
  const user = await requireRoles([UserRole.MANAGER, UserRole.ADMIN, UserRole.MEMBER]);
  const { id } = await params;

  const deal = await getDeal(Number(id));
  if (!deal) redirect("/deals");

  const dealCoreRelations = await getDealCoreRelations(Number(id));
  if (!dealCoreRelations) redirect("/deals");

  const activityList = await getDealActivityList(Number(id));

  const selectedBusinessUnit = await getSelectedBusinessUnit(user.businessUnit);
  const users = await getUserList(selectedBusinessUnit);
  const userList = users.map((user) => ({
    value: user.id,
    label: user.username,
  }));

  const contacts = await getContactList();
  const contactList = contacts.map((contact) => ({
    value: contact.id,
    label: contact.name,
  }));

  return (
    <SidebarProvider>
      <AppSidebarWrapper user={user} />
      <SidebarInset>
        <Header title="Deals" subTitle={deal.name} />
        <DealDetails
          deal={deal}
          dealCoreRelations={dealCoreRelations}
          activityList={activityList}
          userList={userList}
          contactList={contactList}
          userId={user.id}
          user={user}
        />
      </SidebarInset>
    </SidebarProvider>
  );
}
