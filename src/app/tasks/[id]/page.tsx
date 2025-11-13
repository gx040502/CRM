import { getTask } from "@/app/actions/tasks";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { Header } from "@/components/sidebar/header";
import TaskDetails from "@/components/tasks/task-details";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireAuth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function Page({ params }: Readonly<{ params: Promise<{ id: string }> }>) {
  const user = await requireAuth();
  const { id } = await params;

  const task = await getTask(Number(id));
  if (!task) redirect("/tasks");

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <Header title="Tasks" subTitle={task.title} />
        <TaskDetails task={task} />
      </SidebarInset>
    </SidebarProvider>
  );
}
