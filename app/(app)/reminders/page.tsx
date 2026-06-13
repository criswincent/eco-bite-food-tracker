"use client"

import { useMemo } from "react"
import { useApp } from "@/lib/app-context"
import { daysUntil, getStatus } from "@/lib/store"
import { FoodItemCard } from "@/components/food-item-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { BellRing, CheckCircle2, Clock, AlertTriangle, Skull } from "lucide-react"
import { toast } from "sonner"

export default function RemindersPage() {
  const { items, profile, markConsumed, deleteItem } = useApp()

  const grouped = useMemo(() => {
    const sorted = [...items].sort(
      (a, b) => daysUntil(a.expiresAt) - daysUntil(b.expiresAt)
    )

    return {
      expired: sorted.filter((i) => getStatus(i.expiresAt) === "expired"),
      urgent: sorted.filter((i) => getStatus(i.expiresAt) === "urgent"),
      warning: sorted.filter((i) => getStatus(i.expiresAt) === "warning"),
      safe: sorted.filter((i) => getStatus(i.expiresAt) === "safe"),
    }
  }, [items])

  function handleConsume(id: string) {
    const item = items.find((i) => i.id === id)
    markConsumed(id)
    toast.success(`"${item?.name}" marked as consumed!`)
  }

  function handleDelete(id: string) {
    const item = items.find((i) => i.id === id)
    deleteItem(id)
    toast.error(`Removed "${item?.name}"`)
  }

  const totalAlerts =
    grouped.expired.length + grouped.urgent.length + grouped.warning.length

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 p-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Expiration Reminders
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Items notified {profile.notifyDaysBefore} days before expiry.
          </p>
        </div>
        {totalAlerts > 0 ? (
          <Badge variant="destructive" className="rounded-full px-3">
            {totalAlerts} alert{totalAlerts !== 1 ? "s" : ""}
          </Badge>
        ) : (
          <Badge variant="secondary" className="eco-badge-safe rounded-full px-3">
            All clear
          </Badge>
        )}
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          {
            label: "Expired",
            count: grouped.expired.length,
            icon: Skull,
            cls: "eco-badge-urgent",
            iconCls: "text-[var(--status-danger)]",
            bg: "bg-[oklch(from_var(--status-danger)_l_c_h_/_0.1)]",
          },
          {
            label: "Urgent (0-2d)",
            count: grouped.urgent.length,
            icon: AlertTriangle,
            cls: "eco-badge-urgent",
            iconCls: "text-[var(--status-danger)]",
            bg: "bg-[oklch(from_var(--status-danger)_l_c_h_/_0.1)]",
          },
          {
            label: "Warning (3-5d)",
            count: grouped.warning.length,
            icon: Clock,
            cls: "eco-badge-warning",
            iconCls: "text-[var(--status-warning)]",
            bg: "bg-[oklch(from_var(--status-warning)_l_c_h_/_0.1)]",
          },
          {
            label: "Safe",
            count: grouped.safe.length,
            icon: CheckCircle2,
            cls: "eco-badge-safe",
            iconCls: "text-[var(--status-success)]",
            bg: "bg-[oklch(from_var(--status-success)_l_c_h_/_0.1)]",
          },
        ].map(({ label, count, icon: Icon, iconCls, bg }) => (
          <Card key={label} className="eco-card border-0">
            <CardContent className="flex items-center gap-3 p-4">
              <div
                className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${bg}`}
              >
                <Icon className={`size-4 ${iconCls}`} />
              </div>
              <div>
                <p className="text-xl font-bold text-foreground">{count}</p>
                <p className="text-[11px] text-muted-foreground">{label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Expired */}
      {grouped.expired.length > 0 && (
        <section className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <Skull className="size-4 text-destructive" />
            <h2 className="text-base font-semibold text-destructive">
              Expired — Discard or Use Immediately
            </h2>
            <Badge variant="destructive" className="rounded-full text-[11px]">
              {grouped.expired.length}
            </Badge>
          </div>
          <div className="flex flex-col gap-2">
            {grouped.expired.map((item) => (
              <FoodItemCard
                key={item.id}
                item={item}
                onDelete={handleDelete}
              />
            ))}
          </div>
        </section>
      )}

      {/* Urgent */}
      {grouped.urgent.length > 0 && (
        <section className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="size-4 text-[var(--status-danger)]" />
            <h2 className="text-base font-semibold text-foreground">
              Use Today or Tomorrow
            </h2>
            <Badge
              variant="secondary"
              className="eco-badge-urgent rounded-full text-[11px]"
            >
              {grouped.urgent.length}
            </Badge>
          </div>
          <div className="flex flex-col gap-2">
            {grouped.urgent.map((item) => (
              <FoodItemCard
                key={item.id}
                item={item}
                onConsume={handleConsume}
                onDelete={handleDelete}
              />
            ))}
          </div>
        </section>
      )}

      {/* Warning */}
      {grouped.warning.length > 0 && (
        <section className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <Clock className="size-4 text-[var(--status-warning)]" />
            <h2 className="text-base font-semibold text-foreground">
              Use Within 5 Days
            </h2>
            <Badge
              variant="secondary"
              className="eco-badge-warning rounded-full text-[11px]"
            >
              {grouped.warning.length}
            </Badge>
          </div>
          <div className="flex flex-col gap-2">
            {grouped.warning.map((item) => (
              <FoodItemCard
                key={item.id}
                item={item}
                onConsume={handleConsume}
                onDelete={handleDelete}
              />
            ))}
          </div>
        </section>
      )}

      <Separator />

      {/* Safe items */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="size-4 text-primary" />
          <h2 className="text-base font-semibold text-foreground">
            All Good — No Action Needed
          </h2>
          <Badge
            variant="secondary"
            className="eco-badge-safe rounded-full text-[11px]"
          >
            {grouped.safe.length}
          </Badge>
        </div>

        {grouped.safe.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No items in the safe zone.
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            {grouped.safe.map((item) => (
              <FoodItemCard
                key={item.id}
                item={item}
                onConsume={handleConsume}
              />
            ))}
          </div>
        )}
      </section>

      {/* Empty state */}
      {items.length === 0 && (
        <div className="eco-card flex flex-col items-center gap-4 py-16 text-center">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-secondary">
            <BellRing className="size-7 text-muted-foreground" />
          </div>
          <div className="flex flex-col gap-1">
            <p className="font-semibold text-foreground">No ingredients available</p>
            <p className="text-sm text-muted-foreground">
              Add ingredients to receive expiration reminders.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
