import { Header } from "@/components/header";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import Task from "@/components/tasks/task-list";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireAuth } from "@/lib/auth";
import { getTasks } from "../actions/task";

export default async function Page() {
  const user = await requireAuth();
  const taskList = await getTasks();
  const buttonData = {
    title: "Add Task",
    url: "/task/new",
  };
  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <Header title="Task" buttonData={buttonData}/>
        <Task taskList={taskList}/>
      </SidebarInset>
    </SidebarProvider>
  );
}
