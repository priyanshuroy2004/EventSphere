"use client"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Calendar, MapPin, Mail } from "lucide-react"

interface Event {
  id: string
  title: string
  event_date: string
  location?: string
  categories?: { name: string; color: string }
}

interface RegistrationConfirmationDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
  event: Event
  isRegistering: boolean
  userEmail?: string
}

export function RegistrationConfirmationDialog({
  open,
  onOpenChange,
  onConfirm,
  event,
  isRegistering,
  userEmail,
}: RegistrationConfirmationDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle>{isRegistering ? "Confirm Registration" : "Confirm Unregistration"}</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-4">
              <p>
                {isRegistering
                  ? "Are you sure you want to register for this event?"
                  : "Are you sure you want to unregister from this event?"}
              </p>

              <div className="bg-muted/50 rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium text-sm">{event.title}</h4>
                  {event.categories && (
                    <Badge
                      variant="secondary"
                      className="text-xs"
                      style={{
                        backgroundColor: `${event.categories.color}20`,
                        color: event.categories.color,
                      }}
                    >
                      {event.categories.name}
                    </Badge>
                  )}
                </div>

                <div className="space-y-2 text-xs text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-3 w-3" />
                    <span>
                      {new Date(event.event_date).toLocaleDateString()} at{" "}
                      {new Date(event.event_date).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>

                  {event.location && (
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3 w-3" />
                      <span>{event.location}</span>
                    </div>
                  )}
                </div>
              </div>

              {isRegistering && userEmail && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <div className="flex items-start gap-2">
                    <Mail className="h-4 w-4 text-blue-600 mt-0.5" />
                    <div className="text-xs">
                      <p className="font-medium text-blue-900">Email Confirmation</p>
                      <p className="text-blue-700 mt-1">
                        A confirmation email will be sent to <strong>{userEmail}</strong> with event details and
                        calendar invite.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>{isRegistering ? "Register" : "Unregister"}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
