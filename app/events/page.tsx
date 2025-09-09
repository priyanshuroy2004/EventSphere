import { createSupabaseServerClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import Link from "next/link"
import { Calendar, MapPin, Users, Search } from "lucide-react"

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; category?: string }>
}) {
  const params = await searchParams
  const supabase = await createSupabaseServerClient()

  // Get current user
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Build query for events
  let query = supabase
    .from("events")
    .select(`
      *,
      categories(name, color),
      profiles(full_name),
      registrations(count)
    `)
    .eq("status", "upcoming")
    .gte("event_date", new Date().toISOString())
    .order("event_date", { ascending: true })

  // Apply search filter
  if (params.search) {
    query = query.or(`title.ilike.%${params.search}%,description.ilike.%${params.search}%`)
  }

  // Apply category filter
  if (params.category) {
    query = query.eq("category_id", params.category)
  }

  const { data: events } = await query

  // Get categories for filter
  const { data: categories } = await supabase.from("categories").select("*").order("name")

  // Get user's registrations if logged in
  let userRegistrations: string[] = []
  if (user) {
    const { data: registrations } = await supabase
      .from("registrations")
      .select("event_id")
      .eq("user_id", user.id)
      .eq("status", "registered")

    userRegistrations = registrations?.map((r) => r.event_id) || []
  }

  return (
    <div className="flex min-h-svh flex-col">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="h-6 w-6 text-primary" />
            <Link href="/" className="text-xl font-bold">
              EventSphere
            </Link>
          </div>
          <div className="flex items-center gap-4">
            {user ? (
              <>
                <Button variant="ghost" asChild>
                  <Link href="/dashboard">Dashboard</Link>
                </Button>
                <form action="/auth/signout" method="post">
                  <Button variant="ghost" type="submit">
                    Sign Out
                  </Button>
                </form>
              </>
            ) : (
              <>
                <Button variant="ghost" asChild>
                  <Link href="/auth/login">Sign In</Link>
                </Button>
                <Button asChild>
                  <Link href="/auth/sign-up">Sign Up</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 container py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Discover Events</h1>
          <p className="text-muted-foreground">Find and register for upcoming events</p>
        </div>

        {/* Filters */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search events..." className="pl-10" defaultValue={params.search} name="search" />
          </div>
          <Select defaultValue={params.category || "all"}>
            {" "}
            {/* Updated default value */}
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem> {/* Updated value */}
              {categories?.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full" style={{ backgroundColor: category.color }} />
                    {category.name}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Events Grid */}
        {events && events.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => {
              const isRegistered = userRegistrations.includes(event.id)
              const registrationCount = event.registrations?.length || 0
              const isFull = event.max_participants && registrationCount >= event.max_participants

              return (
                <Card key={event.id} className="flex flex-col">
                  <CardHeader>
                    <div className="flex items-center justify-between">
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
                      {isRegistered && <Badge variant="default">Registered</Badge>}
                    </div>
                    <CardTitle className="line-clamp-2">{event.title}</CardTitle>
                    <CardDescription className="line-clamp-3">{event.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1 flex flex-col">
                    <div className="space-y-2 text-sm mb-4">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        {new Date(event.event_date).toLocaleDateString()} at{" "}
                        {new Date(event.event_date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </div>
                      {event.location && (
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          {event.location}
                        </div>
                      )}
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        {registrationCount} registered
                        {event.max_participants && ` / ${event.max_participants} max`}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Organized by {event.profiles?.full_name || "Anonymous"}
                      </div>
                    </div>

                    <div className="mt-auto flex gap-2">
                      <Button variant="outline" size="sm" asChild className="flex-1 bg-transparent">
                        <Link href={`/events/${event.id}`}>View Details</Link>
                      </Button>
                      {user && (
                        <Button
                          size="sm"
                          className="flex-1"
                          disabled={isFull && !isRegistered}
                          variant={isRegistered ? "secondary" : "default"}
                        >
                          {isRegistered ? "Registered" : isFull ? "Full" : "Register"}
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No events found</h3>
              <p className="text-muted-foreground">Try adjusting your search or check back later for new events</p>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}
