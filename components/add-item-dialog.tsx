"use client"

import { useState } from "react"
import { FoodItem, FoodCategory, CATEGORIES, CATEGORY_EMOJI } from "@/lib/store"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface AddItemDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (item: Omit<FoodItem, "id" | "addedAt">) => void
  initial?: FoodItem | null
}

const DEFAULT_FORM = {
  name: "",
  category: "Produce" as FoodCategory,
  quantity: 1,
  unit: "pcs",
  expiresAt: "",
  notes: "",
  imageEmoji: "",
}

export function AddItemDialog({
  open,
  onOpenChange,
  onSave,
  initial,
}: AddItemDialogProps) {
  const [form, setForm] = useState(
    initial
      ? {
          name: initial.name,
          category: initial.category,
          quantity: initial.quantity,
          unit: initial.unit,
          expiresAt: initial.expiresAt,
          notes: initial.notes ?? "",
          imageEmoji: initial.imageEmoji ?? "",
        }
      : DEFAULT_FORM
  )

  const isEdit = Boolean(initial)

  function handleSave() {
    if (!form.name.trim() || !form.expiresAt) return
    onSave({
      name: form.name.trim(),
      category: form.category,
      quantity: form.quantity,
      unit: form.unit,
      expiresAt: form.expiresAt,
      notes: form.notes.trim() || undefined,
      imageEmoji: form.imageEmoji || CATEGORY_EMOJI[form.category],
    })
    onOpenChange(false)
    setForm(DEFAULT_FORM)
  }

  const minDate = new Date().toISOString().split("T")[0]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Item" : "Add Food Item"}</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-4 py-2">
          {/* Name */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="item-name">Item name *</Label>
            <Input
              id="item-name"
              placeholder="e.g. Whole Milk"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
          </div>

          {/* Category */}
          <div className="flex flex-col gap-1.5">
            <Label>Category *</Label>
            <Select
              value={form.category}
              onValueChange={(v) =>
                setForm((f) => ({ ...f, category: v as FoodCategory }))
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {CATEGORY_EMOJI[cat]} {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Quantity + Unit */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="item-qty">Quantity *</Label>
              <Input
                id="item-qty"
                type="number"
                min={1}
                value={form.quantity}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    quantity: Math.max(1, parseInt(e.target.value) || 1),
                  }))
                }
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="item-unit">Unit *</Label>
              <Input
                id="item-unit"
                placeholder="lbs, pcs, carton…"
                value={form.unit}
                onChange={(e) =>
                  setForm((f) => ({ ...f, unit: e.target.value }))
                }
              />
            </div>
          </div>

          {/* Expiry */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="item-exp">Expiration date *</Label>
            <Input
              id="item-exp"
              type="date"
              min={minDate}
              value={form.expiresAt}
              onChange={(e) =>
                setForm((f) => ({ ...f, expiresAt: e.target.value }))
              }
            />
          </div>

          {/* Notes */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="item-notes">Notes</Label>
            <Textarea
              id="item-notes"
              placeholder="Optional notes…"
              rows={2}
              value={form.notes}
              onChange={(e) =>
                setForm((f) => ({ ...f, notes: e.target.value }))
              }
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={!form.name.trim() || !form.expiresAt}
          >
            {isEdit ? "Save Changes" : "Add Item"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
