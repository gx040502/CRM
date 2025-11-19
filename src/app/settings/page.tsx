import { getGeminiKey } from "@/app/actions/settings";
import { getUser, getUserCardStats, getUserTableData } from "@/app/actions/users";
import AccountDetails from "@/components/settings/account-details";
import { AppSidebarWrapper } from "@/components/sidebar/app-sidebar-wrapper";
import { Header } from "@/components/sidebar/header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireAuth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function Page() {
  const user = await requireAuth();

  const userInfo = await getUser(user.id);
  if (!userInfo) redirect("/");

  const numContacts = await getUserCardStats(user.id);
  const userDealList = await getUserTableData(user.id);
  const geminiKey = await getGeminiKey(user.id);

  return (
    <SidebarProvider>
      <AppSidebarWrapper user={user} />
      <SidebarInset>
        <Header title="Settings" />
        <AccountDetails
          userInfo={userInfo}
          geminiKey={geminiKey}
          numContacts={numContacts}
          userDealList={userDealList}
        />
      </SidebarInset>
    </SidebarProvider>
  );
}
