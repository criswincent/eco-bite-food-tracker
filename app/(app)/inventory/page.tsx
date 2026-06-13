"use client"

import { useState, useMemo } from "react"
import { useApp } from "@/lib/app-context"
import {
  FoodItem,
  FoodCategory,
  CATEGORIES,
  CATEGORY_EMOJI,
  getStatus,
} from "@/lib/store"

import { FoodItemCard } from "@/components/food-item-card"
import { AddItemDialog } from "@/components/add-item-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Plus, Search, Package } from "lucide-react"
import { toast } from "sonner"

type SortKey = "expiry" | "name" | "category" | "added"
type FilterStatus = "all" | "urgent" | "warning" | "safe" | "expired"

export default function InventoryPage() {
  const { items, addItem, updateItem, deleteItem, markConsumed } = useApp()

  const [search, setSearch] = useState("")
  const [categoryFilter, setCategoryFilter] = useState<FoodCategory | "all">("all")
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("all")
  const [sort, setSort] = useState<SortKey>("expiry")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<FoodItem | null>(null)

  const filtered = useMemo(() => {
    let result = [...items]

    if (search.trim()) {
      const q = search.toLowerCase()
      result = result.filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          i.category.toLowerCase().includes(q) ||
          i.notes?.toLowerCase().includes(q)
      )
    }

    if (categoryFilter !== "all") {
      result = result.filter((i) => i.category === categoryFilter)
    }

    if (statusFilter !== "all") {
      result = result.filter((i) => getStatus(i.expiresAt) === statusFilter)
    }

    result.sort((a, b) => {
      if (sort === "expiry") return a.expiresAt.localeCompare(b.expiresAt)
      if (sort === "name") return a.name.localeCompare(b.name)
      if (sort === "category") return a.category.localeCompare(b.category)
      return b.addedAt.localeCompare(a.addedAt)
    })

    return result
  }, [items, search, categoryFilter, statusFilter, sort])

  function handleSave(data: Omit<FoodItem, "id" | "addedAt">) {
    if (editingItem) {
      updateItem(editingItem.id, data)
      toast.success(`Updated "${data.name}"`)
    } else {
      addItem(data)
      toast.success(`Added "${data.name}" to inventory`)
    }
    setEditingItem(null)
  }

  function handleEdit(item: FoodItem) {
    setEditingItem(item)
    setDialogOpen(true)
  }

  function handleDelete(id: string) {
    const item = items.find((i) => i.id === id)
    deleteItem(id)
    toast.error(`Removed "${item?.name}"`)
  }

  function handleConsume(id: string) {
    const item = items.find((i) => i.id === id)
    markConsumed(id)
    toast.success(`"${item?.name}" marked as consumed!`)
  }

  const STATUS_FILTERS: { value: FilterStatus; label: string }[] = [
    { value: "all", label: "All" },
    { value: "urgent", label: "Urgent" },
    { value: "warning", label: "Warning" },
    { value: "safe", label: "Safe" },
    { value: "expired", label: "Expired" },
  ]

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Food Inventory</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {items.length} items tracked
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingItem(null)
            setDialogOpen(true)
          }}
          className="rounded-xl"
        >
          <Plus data-icon="inline-start" />
          Add Item
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search items…"
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Filter row */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Status pills */}
          <div className="flex flex-wrap gap-1.5">
            {STATUS_FILTERS.map(({ value, label }) => (
              <button
                key={value}
                onClick={() => setStatusFilter(value)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  statusFilter === value
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-accent"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="ml-auto flex gap-2">
            {/* Category */}
            <Select
              value={categoryFilter}
              onValueChange={(v) =>
                setCategoryFilter(v as FoodCategory | "all")
              }
            >
              <SelectTrigger className="h-8 w-36 text-xs">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {CATEGORY_EMOJI[cat]} {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Sort */}
            <Select
              value={sort}
              onValueChange={(v) => setSort(v as SortKey)}
            >
              <SelectTrigger className="h-8 w-32 text-xs">
                <SelectValue placeholder="Sort" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="expiry">Expiry Date</SelectItem>
                <SelectItem value="name">Name</SelectItem>
                <SelectItem value="category">Category</SelectItem>
                <SelectItem value="added">Recently Added</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">
          {filtered.length} of {items.length} items
        </p>
        {(search || categoryFilter !== "all" || statusFilter !== "all") && (
          <button
            className="text-xs text-primary hover:underline"
            onClick={() => {
              setSearch("")
              setCategoryFilter("all")
              setStatusFilter("all")
            }}
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Items list */}
      {filtered.length === 0 ? (
        <div className="eco-card flex flex-col items-center gap-4 py-16 text-center">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-secondary">
            <Package className="size-7 text-muted-foreground" />
          </div>
          <div className="flex flex-col gap-1">
            <p className="font-semibold text-foreground">
              {items.length === 0 ? "No ingredients yet" : "No items found"}
            </p>
            <p className="text-sm text-muted-foreground">
              {items.length === 0
                ? "Start building your inventory by adding your first ingredient."
                : "Try adjusting your search or filters."}
            </p>
          </div>
          {items.length === 0 && (
            <Button
              onClick={() => setDialogOpen(true)}
              className="rounded-xl"
            >
              <Plus data-icon="inline-start" />
              Add Ingredient
            </Button>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {filtered.map((item) => (
            <FoodItemCard
              key={item.id}
              item={item}
              onEdit={handleEdit}
              onConsume={handleConsume}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <AddItemDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) setEditingItem(null)
        }}
        onSave={handleSave}
        initial={editingItem}
      />
    </div>
  )
}
