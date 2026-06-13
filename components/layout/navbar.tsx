"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { LayoutDashboard, Package, BellRing, User, Wheat, Menu, LogOut } from "lucide-react"
import { useState } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { useApp } from "@/lib/app-context"
import { daysUntil } from "@/lib/store"

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/inventory",  label: "Inventory",  icon: Package },
  { href: "/reminders",  label: "Reminders",  icon: BellRing },
  { href: "/profile",    label: "Profile",    icon: User },
]

export function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const { items, profile, signOut } = useApp()
  const [mobileOpen, setMobileOpen] = useState(false)

  const urgentCount = items.filter((item) => {
    const d = daysUntil(item.expiresAt)
    return d >= 0 && d <= profile.notifyDaysBefore
  }).length

  const initials = profile.name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4 sm:px-6">
        {/* Logo */}
        <Link href="/dashboard" className="flex shrink-0 items-center gap-2 mr-2">
          <div className="flex size-7 items-center justify-center rounded-lg bg-primary">
            <Wheat className="size-3.5 text-primary-foreground" />
          </div>
          <span className="text-sm font-semibold tracking-tight text-foreground">
            EcoBite
          </span>
        </Link>

        {/* Desktop nav links */}
        <nav className="hidden md:flex items-center gap-1 flex-1">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = pathname.startsWith(href)
            const showBadge = href === "/reminders" && urgentCount > 0
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "relative flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                )}
              >
                <Icon className="size-4 shrink-0" />
                {label}
                {showBadge && (
                  <Badge
                    variant="destructive"
                    className="ml-0.5 h-4 min-w-4 rounded-full px-1 text-[10px]"
                  >
                    {urgentCount}
                  </Badge>
                )}
              </Link>
            )
          })}
        </nav>

        {/* Right side: avatar + mobile menu */}
        <div className="ml-auto flex items-center gap-3">
          {/* Avatar */}
          <button
            onClick={() => router.push("/profile")}
            className="hidden md:flex items-center gap-2 rounded-xl px-2 py-1 transition-colors hover:bg-accent"
            aria-label="Go to profile"
          >
            <Avatar className="size-7">
              <AvatarFallback className="bg-primary text-[11px] font-semibold text-primary-foreground">
                {initials}
              </AvatarFallback>
            </Avatar>
            <span className="text-sm text-muted-foreground">{profile.name.split(" ")[0]}</span>
          </button>

          {/* Sign out — desktop */}
          <Button
            variant="ghost"
            size="icon"
            className="hidden md:flex text-muted-foreground hover:text-foreground"
            onClick={signOut}
            aria-label="Sign out"
          >
            <LogOut className="size-4" />
          </Button>

          {/* Mobile hamburger */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="size-5" />
          </Button>
        </div>
      </div>

      {/* Mobile drawer */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="right" className="w-64 bg-background p-0">
          <SheetTitle className="sr-only">Navigation menu</SheetTitle>
          <div className="flex flex-col h-full">
            {/* Mobile header */}
            <div className="flex items-center gap-2 px-5 py-5">
              <div className="flex size-8 items-center justify-center rounded-xl bg-primary">
                <Wheat className="size-4 text-primary-foreground" />
              </div>
              <span className="text-base font-semibold text-foreground">EcoBite</span>
            </div>
            <Separator />
            {/* Mobile links */}
            <nav className="flex flex-col gap-1 px-3 py-4">
              {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
                const active = pathname.startsWith(href)
                const showBadge = href === "/reminders" && urgentCount > 0
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                      active
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-accent hover:text-foreground"
                    )}
                  >
                    <Icon className="size-4 shrink-0" />
                    <span className="flex-1">{label}</span>
                    {showBadge && (
                      <Badge
                        variant="destructive"
                        className="h-5 min-w-5 rounded-full px-1 text-[10px]"
                      >
                        {urgentCount}
                      </Badge>
                    )}
                  </Link>
                )
              })}
            </nav>
            {/* Mobile profile + sign out */}
            <div className="mt-auto border-t border-border/60 px-5 py-4">
              <div className="flex items-center gap-3">
                <Avatar className="size-8">
                  <AvatarFallback className="bg-primary text-xs font-semibold text-primary-foreground">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">{profile.name}</p>
                  <p className="truncate text-[11px] text-muted-foreground">{profile.email}</p>
                </div>
                <button
                  onClick={signOut}
                  className="shrink-0 text-muted-foreground hover:text-foreground transition-colors"
                  aria-label="Sign out"
                >
                  <LogOut className="size-4" />
                </button>
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  )
}
