import { getTasks } from "@/app/actions/tasks";
import { AppSidebarWrapper } from "@/components/sidebar/app-sidebar-wrapper";
import { Header } from "@/components/sidebar/header";
import TaskList from "@/components/tasks/task-list";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireRoles } from "@/lib/auth";
import { UserRole } from "@/lib/types/prisma";
import { UserPreferences } from "@/types/user-preferences";

export default async function Page() {
  const user = await requireRoles([UserRole.MANAGER, UserRole.ADMIN, UserRole.MEMBER]);
  const userLayouts = (user.preferences as UserPreferences)?.layouts;

  const taskList = await getTasks(user.id);

  return (
    <SidebarProvider>
      <AppSidebarWrapper user={user} />
      <SidebarInset className="overflow-hidden">
        <Header title="Tasks" />
        <TaskList taskList={taskList} userLayouts={userLayouts} />
      </SidebarInset>
    </SidebarProvider>
  );
}
