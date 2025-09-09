import { redirect, notFound } from "next/navigation"
import { createSupabaseServerClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { Calendar, MapPin, Users, Edit, Trash2 } from "lucide-react"

export default async function EventManagePage({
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
    .select(`
      *,
      categories(name, color),
      profiles(full_name, email)
    `)
    .eq("id", id)
    .eq("organizer_id", data.user.id)
    .single()

  if (!event) {
    notFound()
  }

  // Get registrations
  const { data: registrations } = await supabase
    .from("registrations")
    .select(`
      *,
      profiles(full_name, email)
    `)
    .eq("event_id", id)
    .order("registered_at", { ascending: false })

  return (
    <div className="container py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{event.title}</h1>
          <p className="text-muted-foreground">Manage your event</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href={`/dashboard/events/${event.id}/edit`}>
              <Edit className="h-4 w-4 mr-2" />
              Edit Event
            </Link>
          </Button>
          <Button variant="destructive">
            <Trash2 className="h-4 w-4 mr-2" />
            Delete Event
          </Button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Event Details */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Event Details</CardTitle>
                {event.categories && (
                  <Badge
                    variant="secondary"
                    style={{
                      backgroundColor: `${event.categories.color}20`,
                      color: event.categories.color,
                      borderColor: event.categories.color,
                    }}
                  >
                    {event.categories.name}
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">{event.description}</p>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{new Date(event.event_date).toLocaleString()}</span>
                </div>
                {event.location && (
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{event.location}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">
                    {registrations?.length || 0} registered
                    {event.max_participants && ` / ${event.max_participants} max`}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Registrations */}
          <Card>
            <CardHeader>
              <CardTitle>Registrations ({registrations?.length || 0})</CardTitle>
              <CardDescription>People who have registered for your event</CardDescription>
            </CardHeader>
            <CardContent>
              {registrations && registrations.length > 0 ? (
                <div className="space-y-4">
                  {registrations.map((registration) => (
                    <div key={registration.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">{registration.profiles?.full_name || "Anonymous"}</p>
                        <p className="text-sm text-muted-foreground">{registration.profiles?.email}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground">Registered on</p>
                        <p className="text-sm">{new Date(registration.registered_at).toLocaleDateString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">No registrations yet</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button className="w-full bg-transparent" variant="outline" asChild>
                <Link href={`/events/${event.id}`}>View Public Page</Link>
              </Button>
              <Button className="w-full bg-transparent" variant="outline">
                Export Registrations
              </Button>
              <Button className="w-full bg-transparent" variant="outline">
                Send Update to Participants
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Event Statistics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Total Registrations</span>
                <span className="font-medium">{registrations?.length || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Available Spots</span>
                <span className="font-medium">
                  {event.max_participants ? event.max_participants - (registrations?.length || 0) : "Unlimited"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Created</span>
                <span className="font-medium">{new Date(event.created_at).toLocaleDateString()}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
