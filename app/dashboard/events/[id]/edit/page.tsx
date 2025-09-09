import { redirect, notFound } from "next/navigation"
import { createSupabaseServerClient } from "@/lib/supabase/server"
import { EventForm } from "@/components/event-form"

export default async function EditEventPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createSupabaseServerClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  // Get event details
  const { data: event } = await supabase
    .from("events")
    .select("*")
    .eq("id", id)
    .eq("organizer_id", data.user.id)
    .single()

  if (!event) {
    notFound()
  }

  // Get categories for the form
  const { data: categories } = await supabase.from("categories").select("*").order("name")

  return (
    <div className="container py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Edit Event</h1>
        <p className="text-muted-foreground">Update your event details</p>
      </div>

      <EventForm categories={categories || []} event={event} />
    </div>
  )
}
