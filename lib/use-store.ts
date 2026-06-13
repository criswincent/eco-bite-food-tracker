"use client"

import { useState, useCallback } from "react"
import {
  FoodItem,
  UserProfile,
  INITIAL_ITEMS,
  INITIAL_PROFILE,
} from "./store"

export function useAppStore(initialProfile?: Partial<UserProfile>) {
  const [items, setItems] = useState<FoodItem[]>(INITIAL_ITEMS)
  const [profile, setProfile] = useState<UserProfile>({
    ...INITIAL_PROFILE,
    ...initialProfile,
  })

  const addItem = useCallback((item: Omit<FoodItem, "id" | "addedAt">) => {
    const newItem: FoodItem = {
      ...item,
      id: crypto.randomUUID(),
      addedAt: new Date().toISOString().split("T")[0],
    }
    setItems((prev) => [newItem, ...prev])
  }, [])

  const updateItem = useCallback(
    (id: string, updates: Partial<FoodItem>) => {
      setItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
      )
    },
    []
  )

  const deleteItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const markConsumed = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id))
    setProfile((prev) => ({
      ...prev,
      itemsSaved: prev.itemsSaved + 1,
    }))
  }, [])

  const updateProfile = useCallback((updates: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...updates }))
  }, [])

  return {
    items,
    profile,
    addItem,
    updateItem,
    deleteItem,
    markConsumed,
    updateProfile,
  }
}

export type AppStore = ReturnType<typeof useAppStore>
