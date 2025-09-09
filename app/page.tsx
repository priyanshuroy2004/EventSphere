import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import { Calendar, Users, Star, Search, Sparkles, Shield, Zap } from "lucide-react"

export default function HomePage() {
  return (
    <div className="flex min-h-svh flex-col">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl gradient-bg">
              <Calendar className="h-5 w-5 text-white" />
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              EventSphere
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" className="hover-lift text-foreground hover:text-primary" asChild>
              <Link href="/auth/login">Sign In</Link>
            </Button>
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground hover-lift shadow-lg" asChild>
              <Link href="/auth/sign-up">Get Started</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="relative overflow-hidden bg-gradient-to-br from-background via-muted/30 to-accent/5">
          <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
          <div className="container relative py-32 text-center">
            <div className="mx-auto max-w-4xl">
              <div className="mb-8 inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-sm font-medium text-accent-foreground">
                <Sparkles className="h-4 w-4" />
                New: Enhanced event discovery features
              </div>
              <h1 className="text-5xl font-bold tracking-tight sm:text-7xl text-balance leading-tight">
                Manage Events with{" "}
                <span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
                  EventSphere
                </span>
              </h1>
              <p className="mt-8 text-xl leading-relaxed text-muted-foreground text-pretty max-w-3xl mx-auto">
                The complete platform for organizing, discovering, and participating in events. Whether you're a student
                looking for activities or an organizer planning events, EventSphere has you covered.
              </p>
              <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4">
                <Button
                  size="lg"
                  className="bg-primary hover:bg-primary/90 text-primary-foreground hover-lift shadow-xl text-lg px-8 py-6"
                  asChild
                >
                  <Link href="/auth/sign-up">
                    <Zap className="mr-2 h-5 w-5" />
                    Start Organizing
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className="hover-lift text-lg px-8 py-6 border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground bg-transparent"
                  asChild
                >
                  <Link href="/events">
                    <Search className="mr-2 h-5 w-5" />
                    Browse Events
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section className="container py-32">
          <div className="mx-auto max-w-3xl text-center mb-20">
            <h2 className="text-4xl font-bold tracking-tight sm:text-5xl text-balance">
              Everything you need to manage events
            </h2>
            <p className="mt-6 text-xl leading-relaxed text-muted-foreground text-pretty">
              From creation to feedback, EventSphere provides all the tools you need for successful events.
            </p>
          </div>
          <div className="mx-auto max-w-6xl">
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              <Card className="hover-lift border-2 hover:border-primary/20 transition-all duration-300 group">
                <CardHeader className="pb-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
                    <Calendar className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="text-xl">Easy Event Creation</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base leading-relaxed">
                    Create and manage events with our intuitive interface. Set dates, locations, and participant limits
                    with ease.
                  </CardDescription>
                </CardContent>
              </Card>

              <Card className="hover-lift border-2 hover:border-accent/20 transition-all duration-300 group">
                <CardHeader className="pb-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10 group-hover:bg-accent/20 transition-colors">
                    <Users className="h-6 w-6 text-accent" />
                  </div>
                  <CardTitle className="text-xl">Registration Management</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base leading-relaxed">
                    Track registrations, manage participant lists, and send confirmations automatically.
                  </CardDescription>
                </CardContent>
              </Card>

              <Card className="hover-lift border-2 hover:border-primary/20 transition-all duration-300 group sm:col-span-2 lg:col-span-1">
                <CardHeader className="pb-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
                    <Star className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="text-xl">Feedback & Reviews</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base leading-relaxed">
                    Collect valuable feedback from participants to improve future events and build your reputation.
                  </CardDescription>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <section className="bg-muted/30 py-24">
          <div className="container">
            <div className="mx-auto max-w-4xl">
              <div className="grid grid-cols-1 gap-8 sm:grid-cols-3 text-center">
                <div className="space-y-2">
                  <div className="text-4xl font-bold text-primary">10K+</div>
                  <div className="text-muted-foreground">Events Created</div>
                </div>
                <div className="space-y-2">
                  <div className="text-4xl font-bold text-accent">50K+</div>
                  <div className="text-muted-foreground">Active Users</div>
                </div>
                <div className="space-y-2">
                  <div className="text-4xl font-bold text-primary">98%</div>
                  <div className="text-muted-foreground">Satisfaction Rate</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="container py-32">
          <div className="mx-auto max-w-4xl text-center">
            <div className="rounded-3xl bg-primary p-12 text-primary-foreground">
              <Shield className="mx-auto h-16 w-16 mb-6" />
              <h2 className="text-3xl font-bold sm:text-4xl mb-6">Ready to transform your event management?</h2>
              <p className="text-xl mb-8 max-w-2xl mx-auto opacity-90">
                Join thousands of organizers who trust EventSphere for their event management needs.
              </p>
              <Button
                size="lg"
                variant="secondary"
                className="hover-lift text-lg px-8 py-6 bg-background text-foreground hover:bg-muted"
                asChild
              >
                <Link href="/auth/sign-up">Get Started Today</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t bg-muted/50">
        <div className="container py-12">
          <div className="flex flex-col items-center justify-center space-y-4 text-center">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-bg">
                <Calendar className="h-4 w-4 text-white" />
              </div>
              <span className="text-lg font-semibold">EventSphere</span>
            </div>
            <p className="text-sm text-muted-foreground">
              &copy; 2024 EventSphere. Built for seamless event management.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
