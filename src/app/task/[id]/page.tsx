import { getTask } from "@/app/actions/task";
import { Header } from "@/components/header";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import TaskDetails from "@/components/tasks/task-details";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireAuth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function Page({ params }: Readonly<{ params: Promise<{ id: string }> }>) {
  const user = await requireAuth();
  const { id } = await params;

  const task = await getTask(Number(id));
  if (!task) redirect("/task");

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <Header title="Tasks" subTitle={task.title} />
        <TaskDetails selectedTask={task} />
      </SidebarInset>
    </SidebarProvider>
  );
}
