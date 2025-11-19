import { getContactList } from "@/app/actions/contacts";
import ContactList from "@/components/contacts/contact-list";
import { AppSidebarWrapper } from "@/components/sidebar/app-sidebar-wrapper";
import { Header } from "@/components/sidebar/header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireRoles } from "@/lib/auth";
import { UserRole } from "@/lib/types/prisma";
import { UserPreferences } from "@/types/user-preferences";

export default async function Page() {
  const user = await requireRoles([UserRole.MANAGER, UserRole.ADMIN, UserRole.MEMBER]);
  const userLayouts = (user.preferences as UserPreferences)?.layouts;

  const contactList = await getContactList();

  return (
    <SidebarProvider>
      <AppSidebarWrapper user={user} />
      <SidebarInset>
        <Header title="Contacts" />
        <ContactList contactList={contactList} userLayouts={userLayouts} />
      </SidebarInset>
    </SidebarProvider>
  );
}
