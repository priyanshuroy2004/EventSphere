import { redirect } from "next/navigation"
import { createSupabaseServerClient } from "@/lib/supabase/server"
import { EventForm } from "@/components/event-form"

export default async function CreateEventPage() {
  const supabase = await createSupabaseServerClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  // Check if user is an organizer
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).single()

  if (profile?.role !== "organizer" && profile?.role !== "admin") {
    redirect("/dashboard")
  }

  // Get categories for the form
  const { data: categories } = await supabase.from("categories").select("*").order("name")

  return (
    <div className="container py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Create New Event</h1>
        <p className="text-muted-foreground">Fill in the details to create your event</p>
      </div>

      <EventForm categories={categories || []} />
    </div>
  )
}
