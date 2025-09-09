import { redirect } from "next/navigation"
import { createSupabaseServerClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import { Calendar, Plus, Users } from "lucide-react"

export default async function DashboardPage() {
  const supabase = await createSupabaseServerClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  // Get user profile
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", data.user.id).single()

  // Get user's events if they're an organizer
  const { data: events } = await supabase
    .from("events")
    .select(`
      *,
      categories(name, color),
      registrations(count)
    `)
    .eq("organizer_id", data.user.id)
    .order("created_at", { ascending: false })

  // Get user's registrations if they're a student
  const { data: registrations } = await supabase
    .from("registrations")
    .select(`
      *,
      events(
        *,
        categories(name, color)
      )
    `)
    .eq("user_id", data.user.id)
    .eq("status", "registered")
    .order("registered_at", { ascending: false })

  return (
    <div className="flex min-h-svh flex-col">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="h-6 w-6 text-primary" />
            <Link href="/dashboard" className="text-xl font-bold">
              EventSphere
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">Welcome, {profile?.full_name || data.user.email}</span>
            <form action="/auth/signout" method="post">
              <Button variant="ghost" type="submit">
                Sign Out
              </Button>
            </form>
          </div>
        </div>
      </header>

      <main className="flex-1 container py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">
            {profile?.role === "organizer"
              ? "Manage your events and track registrations"
              : "View your registered events and discover new ones"}
          </p>
        </div>

        {profile?.role === "organizer" ? (
          // Organizer Dashboard
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-semibold">Your Events</h2>
              <Button asChild>
                <Link href="/dashboard/events/create">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Event
                </Link>
              </Button>
            </div>

            {events && events.length > 0 ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {events.map((event) => (
                  <Card key={event.id}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: event.categories?.color || "#3B82F6" }}
                        />
                        <span className="text-xs text-muted-foreground">{event.categories?.name}</span>
                      </div>
                      <CardTitle className="line-clamp-2">{event.title}</CardTitle>
                      <CardDescription className="line-clamp-3">{event.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4" />
                          {new Date(event.event_date).toLocaleDateString()}
                        </div>
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4" />
                          {event.registrations?.length || 0} registered
                        </div>
                      </div>
                      <div className="mt-4 flex gap-2">
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/dashboard/events/${event.id}`}>Manage</Link>
                        </Button>
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/dashboard/events/${event.id}/edit`}>Edit</Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No events yet</h3>
                  <p className="text-muted-foreground mb-4">Create your first event to get started</p>
                  <Button asChild>
                    <Link href="/dashboard/events/create">
                      <Plus className="h-4 w-4 mr-2" />
                      Create Event
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        ) : (
          // Student Dashboard
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-semibold">Your Registered Events</h2>
              <Button asChild>
                <Link href="/events">
                  <Calendar className="h-4 w-4 mr-2" />
                  Browse Events
                </Link>
              </Button>
            </div>

            {registrations && registrations.length > 0 ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {registrations.map((registration) => (
                  <Card key={registration.id}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: registration.events.categories?.color || "#3B82F6" }}
                        />
                        <span className="text-xs text-muted-foreground">{registration.events.categories?.name}</span>
                      </div>
                      <CardTitle className="line-clamp-2">{registration.events.title}</CardTitle>
                      <CardDescription className="line-clamp-3">{registration.events.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4" />
                          {new Date(registration.events.event_date).toLocaleDateString()}
                        </div>
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4" />
                          Registered on {new Date(registration.registered_at).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="mt-4">
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/events/${registration.events.id}`}>View Details</Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No registered events</h3>
                  <p className="text-muted-foreground mb-4">Browse and register for events to get started</p>
                  <Button asChild>
                    <Link href="/events">
                      <Calendar className="h-4 w-4 mr-2" />
                      Browse Events
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
