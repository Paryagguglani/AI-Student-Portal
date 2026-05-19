"use client"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import type { User } from "@supabase/supabase-js"
import { LogOut } from "lucide-react"
import Image from "next/image"

export function DashboardHeader({ user, fullName }: { user: User; fullName: string | null }) {
  const router = useRouter()

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/auth/login")
    router.refresh()
  }

  // Prefer profile row full_name, then OAuth-provided name metadata, then email prefix.
  const oauthName =
    (user.user_metadata?.full_name as string | undefined) ?? (user.user_metadata?.name as string | undefined)
  const displayName = fullName || oauthName || user.email?.split("@")[0] || "Student"
  const email = user.email ?? ""

  // Supabase stores the Google profile picture under avatar_url (and sometimes picture).
  const avatarUrl =
    (user.user_metadata?.avatar_url as string | undefined) ?? (user.user_metadata?.picture as string | undefined)

  const initials = displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

  return (
    <header className="flex h-16 items-center justify-between border-b border-border bg-background px-6">
      <div>
        <div className="text-sm text-muted-foreground">Welcome back</div>
        <div className="font-medium">{displayName}</div>
      </div>
      <div className="flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <div className="text-sm font-medium leading-tight">{displayName}</div>
          {email && <div className="text-xs text-muted-foreground leading-tight">{email}</div>}
        </div>
        {avatarUrl ? (
          <Image
            src={avatarUrl || "/placeholder.svg"}
            alt={`${displayName} profile picture`}
            width={36}
            height={36}
            className="h-9 w-9 rounded-full border border-border object-cover"
            unoptimized
          />
        ) : (
          <div
            className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-sm font-medium text-primary"
            aria-hidden="true"
          >
            {initials}
          </div>
        )}
        <Button variant="outline" size="sm" onClick={handleLogout}>
          <LogOut className="mr-2 h-4 w-4" />
          Log out
        </Button>
      </div>
    </header>
  )
}
