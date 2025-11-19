import { getContactList } from "@/app/actions/contacts";
import { getUserList } from "@/app/actions/users";
import DealForm from "@/components/deals/deal-form";
import { AppSidebarWrapper } from "@/components/sidebar/app-sidebar-wrapper";
import { Header } from "@/components/sidebar/header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireRoles } from "@/lib/auth";
import { UserRole } from "@/lib/types/prisma";

export default async function Page() {
  const user = await requireRoles([UserRole.MANAGER, UserRole.ADMIN, UserRole.MEMBER]);

  const contacts = await getContactList();
  const contactList = contacts.map((contact) => ({
    value: contact.id,
    label: contact.name,
  }));

  const users = await getUserList(user.businessUnit);
  const userList = users.map((u) => ({
    value: u.id,
    label: u.username,
  }));

  return (
    <SidebarProvider>
      <AppSidebarWrapper user={user} />
      <SidebarInset>
        <Header title="Deals" subTitle="Add Deal" />
        <DealForm contactList={contactList} userList={userList} user={user} />
      </SidebarInset>
    </SidebarProvider>
  );
}
