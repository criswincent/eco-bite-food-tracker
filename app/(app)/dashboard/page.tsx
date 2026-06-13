"use client"

import { useMemo } from "react"
import Link from "next/link"
import { useApp } from "@/lib/app-context"
import { daysUntil, getStatus, CATEGORY_EMOJI } from "@/lib/store"
import { StatCard } from "@/components/stat-card"
import { FoodItemCard } from "@/components/food-item-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { Package, AlertTriangle, CheckCircle2, TrendingDown, Plus, Inbox } from "lucide-react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts"
import { toast } from "sonner"

export default function DashboardPage() {
  const { items, profile, markConsumed } = useApp()

  const stats = useMemo(() => {
    const total = items.length
    const expiredCount = items.filter((i) => getStatus(i.expiresAt) === "expired").length
    const urgentCount = items.filter((i) => getStatus(i.expiresAt) === "urgent").length
    const warningCount = items.filter((i) => getStatus(i.expiresAt) === "warning").length
    const safeCount = items.filter((i) => getStatus(i.expiresAt) === "safe").length
    return { total, expiredCount, urgentCount, warningCount, safeCount }
  }, [items])

  const urgentItems = useMemo(
    () =>
      items
        .filter((i) => {
          const d = daysUntil(i.expiresAt)
          return d >= 0 && d <= profile.notifyDaysBefore
        })
        .sort((a, b) => daysUntil(a.expiresAt) - daysUntil(b.expiresAt))
        .slice(0, 5),
    [items, profile.notifyDaysBefore]
  )

  const categoryData = useMemo(() => {
    const counts: Record<string, number> = {}
    items.forEach((i) => {
      counts[i.category] = (counts[i.category] ?? 0) + 1
    })
    return Object.entries(counts)
      .map(([name, count]) => ({ name: name.split(" ")[0], count }))
      .sort((a, b) => b.count - a.count)
  }, [items])

  const healthScore = useMemo(() => {
    if (!items.length) return 0
    const safe = items.filter((i) => getStatus(i.expiresAt) === "safe").length
    return Math.round((safe / items.length) * 100)
  }, [items])

  const BAR_COLORS = [
    "var(--color-chart-1)",
    "var(--color-chart-2)",
    "var(--color-chart-3)",
    "var(--color-chart-4)",
    "var(--color-chart-5)",
  ]

  function handleConsume(id: string) {
    const item = items.find((i) => i.id === id)
    markConsumed(id)
    toast.success(`Marked "${item?.name}" as consumed`)
  }

  const isEmpty = items.length === 0

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 p-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Welcome back, {profile.name.split(" ")[0]}. Here&apos;s your food overview.
        </p>
      </div>

      {/* Empty state */}
      {isEmpty && (
        <div className="eco-card flex flex-col items-center gap-4 py-14 text-center px-8">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-secondary">
            <Inbox className="size-7 text-muted-foreground" />
          </div>
          <div className="flex flex-col gap-1">
            <p className="font-semibold text-foreground">Welcome to EcoBite</p>
            <p className="max-w-xs text-sm text-muted-foreground">
              Add your first ingredient to start tracking food waste.
            </p>
          </div>
          <Link href="/inventory">
            <Button className="rounded-xl">
              <Plus data-icon="inline-start" />
              Add Ingredient
            </Button>
          </Link>
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Total Items"
          value={stats.total}
          sub="in your inventory"
          icon={Package}
          iconBg="bg-secondary"
          iconColor="text-foreground"
        />
        <StatCard
          label="Expiring Soon"
          value={stats.urgentCount + stats.warningCount}
          sub={`within ${profile.notifyDaysBefore} days`}
          icon={AlertTriangle}
          iconBg="bg-[oklch(from_var(--status-warning)_l_c_h_/_0.12)]"
          iconColor="text-[var(--status-warning)]"
        />
        <StatCard
          label="Expired"
          value={stats.expiredCount}
          sub="need attention"
          icon={CheckCircle2}
          iconBg="bg-[oklch(from_var(--status-danger)_l_c_h_/_0.12)]"
          iconColor="text-[var(--status-danger)]"
        />
        <StatCard
          label="Items Saved"
          value={profile.itemsSaved}
          sub="all time"
          icon={TrendingDown}
          iconBg="bg-primary/15"
          iconColor="text-primary"
        />
      </div>

      {!isEmpty && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Urgent Items */}
          <div className="flex flex-col gap-3 lg:col-span-2">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-foreground">Needs Attention</h2>
              <Badge variant="secondary" className="text-xs">
                {urgentItems.length} items
              </Badge>
            </div>
            {urgentItems.length === 0 ? (
              <div className="eco-card flex flex-col items-center gap-3 px-6 py-10 text-center">
                <CheckCircle2 className="size-9 text-primary" />
                <p className="font-medium text-foreground">All items look good</p>
                <p className="text-sm text-muted-foreground">
                  Nothing expires within {profile.notifyDaysBefore} days.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {urgentItems.map((item) => (
                  <FoodItemCard
                    key={item.id}
                    item={item}
                    onConsume={handleConsume}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Right column */}
          <div className="flex flex-col gap-4">
            {/* Health score */}
            <Card className="eco-card border-0">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold">Inventory Health</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="flex items-end justify-between">
                  <span className="text-3xl font-bold text-foreground">{healthScore}%</span>
                  <Badge
                    variant="secondary"
                    className={
                      healthScore >= 75
                        ? "eco-badge-safe"
                        : healthScore >= 50
                        ? "eco-badge-warning"
                        : "eco-badge-urgent"
                    }
                  >
                    {healthScore >= 75 ? "Great" : healthScore >= 50 ? "Fair" : "Poor"}
                  </Badge>
                </div>
                <Progress value={healthScore} className="h-2" />
                <Separator />
                <div className="flex flex-col gap-2 text-xs">
                  {[
                    { label: "Safe",              count: stats.safeCount,                          cls: "eco-badge-safe"    },
                    { label: "Warning",           count: stats.warningCount,                       cls: "eco-badge-warning" },
                    { label: "Urgent / Expired",  count: stats.urgentCount + stats.expiredCount,   cls: "eco-badge-urgent"  },
                  ].map(({ label, count, cls }) => (
                    <div key={label} className="flex items-center justify-between">
                      <span className="text-muted-foreground">{label}</span>
                      <span className={`rounded-full px-2 py-0.5 font-medium ${cls}`}>{count}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Category summary mini-list */}
            {categoryData.length > 0 && (
              <Card className="eco-card border-0">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-semibold">By Category</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-2">
                  {categoryData.slice(0, 4).map(({ name, count }) => (
                    <div key={name} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-sm">
                          {CATEGORY_EMOJI[name as keyof typeof CATEGORY_EMOJI] ?? "🍽️"}
                        </span>
                        <span className="text-sm text-muted-foreground">{name}</span>
                      </div>
                      <span className="text-sm font-medium text-foreground">{count}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}

      {/* Category Chart — only show when there is data */}
      {categoryData.length > 0 && (
        <Card className="eco-card border-0">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Items by Category</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={categoryData} barSize={28}>
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--color-card)",
                    border: "1px solid var(--color-border)",
                    borderRadius: "0.75rem",
                    fontSize: 12,
                  }}
                  cursor={{ fill: "var(--color-muted)" }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {categoryData.map((_, i) => (
                    <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
