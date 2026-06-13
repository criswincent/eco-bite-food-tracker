"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Package,
  BellRing,
  User,
  Leaf,
  Menu,
  X,
} from "lucide-react"
import { useState } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { useApp } from "@/lib/app-context"
import { daysUntil } from "@/lib/store"
import { Badge } from "@/components/ui/badge"

const NAV_ITEMS = [
  { href: "/dashboard",  label: "Dashboard",  icon: LayoutDashboard },
  { href: "/inventory",  label: "Inventory",  icon: Package },
  { href: "/reminders",  label: "Reminders",  icon: BellRing },
  { href: "/profile",    label: "Profile",    icon: User },
]

function NavContent({
  urgentCount,
  onClose,
}: {
  urgentCount: number
  onClose?: () => void
}) {
  const pathname = usePathname()

  return (
    <div className="flex h-full flex-col">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 py-6">
        <div className="flex size-8 items-center justify-center rounded-xl bg-primary">
          <Leaf className="size-4 text-primary-foreground" />
        </div>
        <span className="text-lg font-semibold tracking-tight text-foreground">
          EcoBite
        </span>
      </div>

      {/* Nav Links */}
      <nav className="flex flex-1 flex-col gap-1 px-3">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href)
          const showBadge = href === "/reminders" && urgentCount > 0
          return (
            <Link
              key={href}
              href={href}
              onClick={onClose}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              )}
            >
              <Icon className="size-4 shrink-0" />
              <span className="flex-1">{label}</span>
              {showBadge && (
                <Badge
                  variant="destructive"
                  className="ml-auto h-5 min-w-5 rounded-full px-1 text-[10px]"
                >
                  {urgentCount}
                </Badge>
              )}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-border/60 px-5 py-4">
        <p className="text-[11px] text-muted-foreground">
          Reduce waste. Save money.
        </p>
        <p className="text-[11px] font-medium text-primary">Protect the planet.</p>
      </div>
    </div>
  )
}

export function Sidebar() {
  const { items, profile } = useApp()
  const urgentCount = items.filter((item) => {
    const d = daysUntil(item.expiresAt)
    return d >= 0 && d <= profile.notifyDaysBefore
  }).length

  return (
    <aside className="hidden w-56 shrink-0 border-r border-border/60 bg-sidebar lg:flex lg:flex-col">
      <NavContent urgentCount={urgentCount} />
    </aside>
  )
}

export function MobileSidebar() {
  const [open, setOpen] = useState(false)
  const { items, profile } = useApp()
  const urgentCount = items.filter((item) => {
    const d = daysUntil(item.expiresAt)
    return d >= 0 && d <= profile.notifyDaysBefore
  }).length

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        onClick={() => setOpen(true)}
        aria-label="Open menu"
      >
        <Menu className="size-5" />
      </Button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-56 p-0 bg-sidebar">
          <div className="sr-only">Navigation menu</div>
          <NavContent urgentCount={urgentCount} onClose={() => setOpen(false)} />
        </SheetContent>
      </Sheet>
    </>
  )
}
