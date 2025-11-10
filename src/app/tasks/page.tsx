import { Header } from "@/components/header";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import TaskList from "@/components/tasks/task-list";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireAuth } from "@/lib/auth";
import { getTasks } from "../actions/tasks";

export default async function Page() {
  const user = await requireAuth();
  const taskList = await getTasks();

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset className="overflow-x-hidden">
        <Header title="Tasks" />
        <TaskList taskList={taskList} />
      </SidebarInset>
    </SidebarProvider>
  );
}
