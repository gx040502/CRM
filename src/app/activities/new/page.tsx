import { getCompaniesForContactForm, getContact } from "@/app/actions/contacts"
import ActivityNew from "@/components/activities/activity-new"
import { Header } from "@/components/header"
import { AppSidebar } from "@/components/sidebar/app-sidebar"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { requireAuth } from "@/lib/auth"


export default async function Page(props: { searchParams: Promise<{ contactId?: string }> }) {
  const searchParams = await props.searchParams
  const user = await requireAuth()
  const contactId = Number(searchParams.contactId)

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <Header title={"Contacts"} subTitle="Add Activity" />
        <ActivityNew contactId={contactId} />
      </SidebarInset>
    </SidebarProvider>
  )
}
