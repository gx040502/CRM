import { Header } from "@/components/header";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import TaskList from "@/components/tasks/task-list";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { LayoutToggle } from "@/components/ui/toggles/layout-toggle";
import { requireAuth } from "@/lib/auth";
import { getTasks } from "../actions/tasks";

export default async function Page() {
  const user = await requireAuth();
  const taskList = await getTasks();

  const buttonData = {
    title: "Add Task",
    url: "/tasks/new",
  };

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset className="overflow-x-hidden">
        <Header title="Tasks" buttonData={buttonData} />
        <LayoutToggle />
        <TaskList taskList={taskList} />
      </SidebarInset>
    </SidebarProvider>
  );
}
