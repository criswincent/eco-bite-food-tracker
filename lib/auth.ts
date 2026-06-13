"use client"

export interface User {
  id: string
  fullName: string
  email: string
  passwordHash: string
  createdAt: string
}

export interface Session {
  userId: string
  email: string
  fullName: string
}

const USERS_KEY = "ecobite_users"
const SESSION_KEY = "ecobite_session"

// --- User store (localStorage) ---

function getUsers(): User[] {
  if (typeof window === "undefined") return []
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) ?? "[]") as User[]
  } catch {
    return []
  }
}

function saveUsers(users: User[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

// Minimal hash — sufficient for a client-side demo (not cryptographic)
function hashPassword(password: string): string {
  let hash = 0
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i)
    hash = (hash << 5) - hash + char
    hash = hash & hash
  }
  return hash.toString(16)
}

// --- Auth operations ---

export type AuthError =
  | "EMAIL_TAKEN"
  | "INVALID_CREDENTIALS"
  | "USER_NOT_FOUND"

export function signUp(
  fullName: string,
  email: string,
  password: string
): { user: User } | { error: AuthError } {
  const users = getUsers()
  const normalised = email.trim().toLowerCase()

  if (users.some((u) => u.email === normalised)) {
    return { error: "EMAIL_TAKEN" }
  }

  const user: User = {
    id: crypto.randomUUID(),
    fullName: fullName.trim(),
    email: normalised,
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString().split("T")[0],
  }

  saveUsers([...users, user])
  setSession({ userId: user.id, email: user.email, fullName: user.fullName })
  return { user }
}

export function signIn(
  email: string,
  password: string
): { user: User } | { error: AuthError } {
  const users = getUsers()
  const normalised = email.trim().toLowerCase()
  const user = users.find((u) => u.email === normalised)

  if (!user) return { error: "USER_NOT_FOUND" }
  if (user.passwordHash !== hashPassword(password)) return { error: "INVALID_CREDENTIALS" }

  setSession({ userId: user.id, email: user.email, fullName: user.fullName })
  return { user }
}

// --- Session helpers ---

export function setSession(session: Session): void {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session))
}

export function getSession(): Session | null {
  if (typeof window === "undefined") return null
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    return JSON.parse(raw) as Session
  } catch {
    return null
  }
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY)
}
