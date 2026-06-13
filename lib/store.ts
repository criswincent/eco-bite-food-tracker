"use client"

export type FoodCategory =
  | "Produce"
  | "Dairy"
  | "Meat & Seafood"
  | "Bakery"
  | "Pantry"
  | "Frozen"
  | "Beverages"
  | "Leftovers"

export type FoodStatus = "safe" | "warning" | "urgent" | "expired"

export interface FoodItem {
  id: string
  name: string
  category: FoodCategory
  quantity: number
  unit: string
  expiresAt: string // ISO date string
  addedAt: string   // ISO date string
  notes?: string
  imageEmoji?: string
}

export interface UserProfile {
  name: string
  email: string
  householdSize: number
  notifyDaysBefore: number
  weeklyReport: boolean
  joinedAt: string
  itemsSaved: number
}

// Compute days until expiry (negative = expired)
export function daysUntil(isoDate: string): number {
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  const exp = new Date(isoDate)
  exp.setHours(0, 0, 0, 0)
  return Math.round((exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
}

export function getStatus(isoDate: string): FoodStatus {
  const d = daysUntil(isoDate)
  if (d < 0) return "expired"
  if (d <= 2) return "urgent"
  if (d <= 5) return "warning"
  return "safe"
}

// No pre-populated items — inventory starts empty
export const INITIAL_ITEMS: FoodItem[] = []

export const INITIAL_PROFILE: UserProfile = {
  name: "Alex Rivera",
  email: "alex@ecobite.app",
  householdSize: 1,
  notifyDaysBefore: 3,
  weeklyReport: true,
  joinedAt: new Date().toISOString().split("T")[0],
  itemsSaved: 0,
}

export const CATEGORY_EMOJI: Record<FoodCategory, string> = {
  "Produce": "🥦",
  "Dairy": "🧈",
  "Meat & Seafood": "🥩",
  "Bakery": "🥐",
  "Pantry": "🫙",
  "Frozen": "❄️",
  "Beverages": "🥤",
  "Leftovers": "🍱",
}

export const CATEGORIES: FoodCategory[] = [
  "Produce",
  "Dairy",
  "Meat & Seafood",
  "Bakery",
  "Pantry",
  "Frozen",
  "Beverages",
  "Leftovers",
]
