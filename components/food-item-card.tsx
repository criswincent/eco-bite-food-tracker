"use client"

import { FoodItem, daysUntil, getStatus } from "@/lib/store"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CheckCircle2, Trash2, Pencil } from "lucide-react"
import { cn } from "@/lib/utils"

interface FoodItemCardProps {
  item: FoodItem
  onConsume?: (id: string) => void
  onDelete?: (id: string) => void
  onEdit?: (item: FoodItem) => void
  compact?: boolean
}

function ExpiryLabel({ isoDate }: { isoDate: string }) {
  const d = daysUntil(isoDate)
  const status = getStatus(isoDate)

  const label =
    d < 0
      ? `Expired ${Math.abs(d)}d ago`
      : d === 0
      ? "Expires today"
      : d === 1
      ? "Expires tomorrow"
      : `${d} days left`

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium",
        status === "expired" && "eco-badge-urgent",
        status === "urgent" && "eco-badge-urgent",
        status === "warning" && "eco-badge-warning",
        status === "safe" && "eco-badge-safe"
      )}
    >
      {label}
    </span>
  )
}

export function FoodItemCard({
  item,
  onConsume,
  onDelete,
  onEdit,
  compact = false,
}: FoodItemCardProps) {
  const status = getStatus(item.expiresAt)

  return (
    <div
      className={cn(
        "eco-card flex items-center gap-3 p-4",
        status === "expired" && "border-destructive/30",
        status === "urgent" && "border-[oklch(from_var(--status-danger)_l_c_h_/_0.35)]"
      )}
    >
      {/* Emoji */}
      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-xl">
        {item.imageEmoji ?? "🍽️"}
      </div>

      {/* Info */}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="truncate text-sm font-semibold text-foreground">
            {item.name}
          </p>
          <ExpiryLabel isoDate={item.expiresAt} />
        </div>
        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span>
            {item.quantity} {item.unit}
          </span>
          <span className="text-border">·</span>
          <span>{item.category}</span>
          {item.notes && !compact && (
            <>
              <span className="text-border">·</span>
              <span className="truncate italic">{item.notes}</span>
            </>
          )}
        </div>
      </div>

      {/* Actions */}
      {!compact && (
        <div className="flex shrink-0 items-center gap-1">
          {onEdit && (
            <Button
              variant="ghost"
              size="icon"
              className="size-8"
              onClick={() => onEdit(item)}
              aria-label={`Edit ${item.name}`}
            >
              <Pencil className="size-3.5" />
            </Button>
          )}
          {onConsume && (
            <Button
              variant="ghost"
              size="icon"
              className="size-8 text-primary hover:text-primary"
              onClick={() => onConsume(item.id)}
              aria-label={`Mark ${item.name} as consumed`}
            >
              <CheckCircle2 className="size-3.5" />
            </Button>
          )}
          {onDelete && (
            <Button
              variant="ghost"
              size="icon"
              className="size-8 text-destructive hover:text-destructive"
              onClick={() => onDelete(item.id)}
              aria-label={`Delete ${item.name}`}
            >
              <Trash2 className="size-3.5" />
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
