import { Header } from "@/components/header";
import Pipeline from "@/components/pipeline";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireAuth } from "@/lib/auth";
import { getDeals } from "../actions/deals";

export default async function Page() {
  const user = await requireAuth();
  const deals = await getDeals();
  const buttonData = {
    title: "Add Deal",
    url: "/deals/new",
  };

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
        <SidebarInset>
          <div className="flex flex-col">
            <div>
              <Header title="Pipeline" buttonData={buttonData} />
            </div>
            <div>
              <Pipeline dealList={deals} />
            </div>
          </div>
        </SidebarInset>
    </SidebarProvider>

  );
}
