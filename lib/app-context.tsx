"use client"

import { createContext, useContext, ReactNode, useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { useAppStore, AppStore } from "./use-store"
import { getSession, clearSession, Session } from "./auth"

interface AppContextValue extends AppStore {
  currentUser: Session | null
  signOut: () => void
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const router = useRouter()
  // Read the session once synchronously so it's available before first render
  const sessionRef = useRef<Session | null>(getSession())
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!sessionRef.current) {
      router.replace("/signin")
    } else {
      setReady(true)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const store = useAppStore(
    sessionRef.current
      ? {
          name: sessionRef.current.fullName,
          email: sessionRef.current.email,
          joinedAt: new Date().toISOString().split("T")[0],
        }
      : undefined
  )

  function signOut() {
    clearSession()
    router.replace("/signin")
  }

  if (!ready) return null

  return (
    <AppContext.Provider
      value={{ ...store, currentUser: sessionRef.current, signOut }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error("useApp must be used within AppProvider")
  return ctx
}
