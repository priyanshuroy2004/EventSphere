"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createSupabaseClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { RegistrationConfirmationDialog } from "./registration-confirmation-dialog"

interface Event {
  id: string
  title: string
  event_date: string
  location?: string
  categories?: { name: string; color: string }
}

interface RegistrationButtonProps {
  event: Event
  isRegistered: boolean
  isFull: boolean
  userEmail?: string
}

export function RegistrationButton({ event, isRegistered, isFull, userEmail }: RegistrationButtonProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [showConfirmation, setShowConfirmation] = useState(false)
  const [pendingAction, setPendingAction] = useState<"register" | "unregister" | null>(null)
  const router = useRouter()
  const { toast } = useToast()

  const handleButtonClick = () => {
    setPendingAction(isRegistered ? "unregister" : "register")
    setShowConfirmation(true)
  }

  const handleConfirmRegistration = async () => {
    const supabase = createSupabaseClient()
    setIsLoading(true)
    setShowConfirmation(false)

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) {
        toast({
          title: "Authentication required",
          description: "Please sign in to register for events",
          variant: "destructive",
        })
        return
      }

      if (pendingAction === "unregister") {
        const { error } = await supabase.from("registrations").delete().eq("user_id", user.id).eq("event_id", event.id)

        if (error) throw error

        toast({
          title: "Successfully unregistered",
          description: `You have been removed from "${event.title}". We hope to see you at future events!`,
        })
      } else {
        const { error } = await supabase.from("registrations").insert({
          user_id: user.id,
          event_id: event.id,
          status: "registered",
        })

        if (error) throw error

        toast({
          title: "Registration confirmed! 🎉",
          description: `You're all set for "${event.title}" on ${new Date(event.event_date).toLocaleDateString()}. Check your email for confirmation details.`,
        })
      }

      router.refresh()
    } catch (error: unknown) {
      toast({
        title: "Registration failed",
        description: error instanceof Error ? error.message : "An error occurred",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
      setPendingAction(null)
    }
  }

  if (isFull && !isRegistered) {
    return (
      <Button className="w-full" disabled>
        Event Full
      </Button>
    )
  }

  return (
    <>
      <Button
        className="w-full"
        onClick={handleButtonClick}
        disabled={isLoading}
        variant={isRegistered ? "secondary" : "default"}
      >
        {isLoading
          ? isRegistered
            ? "Unregistering..."
            : "Registering..."
          : isRegistered
            ? "Unregister"
            : "Register Now"}
      </Button>

      <RegistrationConfirmationDialog
        open={showConfirmation}
        onOpenChange={setShowConfirmation}
        onConfirm={handleConfirmRegistration}
        event={event}
        isRegistering={pendingAction === "register"}
        userEmail={userEmail}
      />
    </>
  )
}
