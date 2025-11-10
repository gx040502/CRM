import { Header } from "@/components/header";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import TaskForm from "@/components/tasks/task-form";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireAuth } from "@/lib/auth";

export default async function Page() {
  const user = await requireAuth();

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <Header title="Tasks" subTitle="Add Task" />
        <TaskForm />
      </SidebarInset>
    </SidebarProvider>
  );
}
