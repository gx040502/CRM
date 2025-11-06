import TaskNew from "@/components/tasks/task-new";
import { Header } from "@/components/header";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireAuth } from "@/lib/auth";
import { TaskStatus } from "@/types/enums/task-status";

export default async function Page() {
  const user = await requireAuth();
  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <Header title="Task" subTitle="Add Task" />
        <TaskNew user={user} />
      </SidebarInset>
    </SidebarProvider>
  );
}
