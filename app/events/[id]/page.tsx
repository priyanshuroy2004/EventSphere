import { notFound } from "next/navigation"
import { createSupabaseServerClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { RegistrationButton } from "@/components/registration-button"
import { EventFeedbackForm } from "@/components/event-feedback-form"
import Link from "next/link"
import { Calendar, MapPin, Users, ArrowLeft, User } from "lucide-react"

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createSupabaseServerClient()

  // Get current user
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Get event details
  const { data: event } = await supabase
    .from("events")
    .select(`
      *,
      categories(name, color),
      profiles(full_name, email)
    `)
    .eq("id", id)
    .single()

  if (!event) {
    notFound()
  }

  // Get registrations count and check if user is registered
  const { data: registrations } = await supabase
    .from("registrations")
    .select("user_id, status")
    .eq("event_id", id)
    .eq("status", "registered")

  const registrationCount = registrations?.length || 0
  const userRegistration = user ? registrations?.find((r) => r.user_id === user.id) : null
  const isUserRegistered = !!userRegistration
  const isFull = event.max_participants && registrationCount >= event.max_participants

  let canLeaveFeedback = false
  let hasLeftFeedback = false
  if (user) {
    const { data: attendedRegistration } = await supabase
      .from("registrations")
      .select("status")
      .eq("user_id", user.id)
      .eq("event_id", id)
      .eq("status", "attended")
      .single()

    canLeaveFeedback = !!attendedRegistration && new Date(event.event_date) < new Date()

    if (canLeaveFeedback) {
      const { data: existingFeedback } = await supabase
        .from("event_feedback")
        .select("id")
        .eq("user_id", user.id)
        .eq("event_id", id)
        .single()

      hasLeftFeedback = !!existingFeedback
    }
  }

  // Get user's profile if logged in
  let userProfile = null
  if (user) {
    const { data: profile } = await supabase.from("profiles").select("role, email").eq("id", user.id).single()
    userProfile = profile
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
        <div className="mb-6">
          <Button variant="ghost" asChild>
            <Link href="/events">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Events
            </Link>
          </Button>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Event Details */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <h1 className="text-3xl font-bold">{event.title}</h1>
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
                  {isUserRegistered && (
                    <Badge variant="default" className="ml-4">
                      You're Registered
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h3 className="font-semibold mb-2">Description</h3>
                  <p className="text-muted-foreground leading-relaxed">{event.description}</p>
                </div>

                <Separator />

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="flex items-center gap-3">
                    <Calendar className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="font-medium">Date & Time</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(event.event_date).toLocaleDateString()} at{" "}
                        {new Date(event.event_date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </p>
                    </div>
                  </div>

                  {event.location && (
                    <div className="flex items-center gap-3">
                      <MapPin className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium">Location</p>
                        <p className="text-sm text-muted-foreground">{event.location}</p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-3">
                    <Users className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="font-medium">Participants</p>
                      <p className="text-sm text-muted-foreground">
                        {registrationCount} registered
                        {event.max_participants && ` / ${event.max_participants} max`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <User className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="font-medium">Organizer</p>
                      <p className="text-sm text-muted-foreground">{event.profiles?.full_name || "Anonymous"}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Feedback Form */}
            {canLeaveFeedback && !hasLeftFeedback && (
              <EventFeedbackForm
                eventId={event.id}
                eventTitle={event.title}
                onFeedbackSubmitted={() => window.location.reload()}
              />
            )}

            {hasLeftFeedback && (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center text-muted-foreground">
                    <p>✅ Thank you for your feedback on this event!</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Registration Card */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Registration</CardTitle>
                <CardDescription>
                  {isFull && !isUserRegistered
                    ? "This event is full"
                    : isUserRegistered
                      ? "You're registered for this event"
                      : "Register to attend this event"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {user ? (
                  userProfile?.role === "student" ? (
                    <RegistrationButton
                      event={event}
                      isRegistered={isUserRegistered}
                      isFull={isFull}
                      userEmail={userProfile?.email}
                    />
                  ) : (
                    <div className="text-center py-4">
                      <p className="text-sm text-muted-foreground">Only students can register for events</p>
                    </div>
                  )
                ) : (
                  <div className="space-y-3">
                    <p className="text-sm text-muted-foreground text-center">Sign in to register for this event</p>
                    <Button className="w-full" asChild>
                      <Link href="/auth/login">Sign In</Link>
                    </Button>
                    <Button variant="outline" className="w-full bg-transparent" asChild>
                      <Link href="/auth/sign-up">Create Account</Link>
                    </Button>
                  </div>
                )}

                <Separator />

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Available Spots</span>
                    <span className="font-medium">
                      {event.max_participants ? Math.max(0, event.max_participants - registrationCount) : "Unlimited"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Registration Status</span>
                    <span className="font-medium">{isFull ? "Full" : "Open"}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Event Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Created</span>
                  <span>{new Date(event.created_at).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status</span>
                  <span className="capitalize">{event.status}</span>
                </div>
                {event.updated_at !== event.created_at && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Last Updated</span>
                    <span>{new Date(event.updated_at).toLocaleDateString()}</span>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
