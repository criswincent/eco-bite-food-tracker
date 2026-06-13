"use client"

import { useState } from "react"
import { useApp } from "@/lib/app-context"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Bell, Save, TrendingDown, Package } from "lucide-react"
import { toast } from "sonner"

export default function ProfilePage() {
  const { profile, updateProfile, items } = useApp()

  const [name, setName] = useState(profile.name)
  const [email, setEmail] = useState(profile.email)
  const [householdSize, setHouseholdSize] = useState(profile.householdSize)
  const [notifyDays, setNotifyDays] = useState(profile.notifyDaysBefore)
  const [weeklyReport, setWeeklyReport] = useState(profile.weeklyReport)

  function handleSave() {
    updateProfile({
      name,
      householdSize,
      notifyDaysBefore: notifyDays,
      weeklyReport,
    })
    toast.success("Profile saved")
  }

  const initials = name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6 p-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">My Profile</h1>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Manage your account and preferences.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left: Avatar + account overview */}
        <div className="flex flex-col gap-4">
          {/* Profile card */}
          <Card className="eco-card border-0">
            <CardContent className="flex flex-col items-center gap-4 p-6 text-center">
              <Avatar className="size-16">
                <AvatarFallback className="bg-primary text-lg font-semibold text-primary-foreground">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold text-foreground">{profile.name}</p>
                <p className="text-sm text-muted-foreground">{profile.email}</p>
              </div>
              <Badge variant="secondary" className="eco-badge-safe rounded-full px-3 text-xs">
                Member since {new Date(profile.joinedAt).getFullYear()}
              </Badge>
            </CardContent>
          </Card>

          {/* Account stats */}
          <Card className="eco-card border-0">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Account Overview</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/15">
                  <TrendingDown className="size-4 text-primary" />
                </div>
                <div className="flex flex-1 items-center justify-between">
                  <span className="text-sm text-muted-foreground">Items Saved</span>
                  <span className="text-sm font-semibold text-foreground">
                    {profile.itemsSaved}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary">
                  <Package className="size-4 text-foreground" />
                </div>
                <div className="flex flex-1 items-center justify-between">
                  <span className="text-sm text-muted-foreground">In Inventory</span>
                  <span className="text-sm font-semibold text-foreground">
                    {items.length}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: Settings forms */}
        <div className="flex flex-col gap-4 lg:col-span-2">
          {/* Personal info */}
          <Card className="eco-card border-0">
            <CardHeader>
              <CardTitle className="text-base font-semibold">Personal Information</CardTitle>
              <CardDescription>Update your name and contact details.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="profile-name">Full name</Label>
                  <Input
                    id="profile-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="profile-email">Email</Label>
                  <Input
                    id="profile-email"
                    type="email"
                    value={email}
                    readOnly
                    className="cursor-default opacity-60"
                    aria-readonly="true"
                  />
                  <p className="text-xs text-muted-foreground">
                    Email cannot be changed after sign-up.
                  </p>
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="household-size">Household size</Label>
                <div className="flex items-center gap-3">
                  <Input
                    id="household-size"
                    type="number"
                    min={1}
                    max={20}
                    className="w-24"
                    value={householdSize}
                    onChange={(e) =>
                      setHouseholdSize(Math.max(1, parseInt(e.target.value) || 1))
                    }
                  />
                  <span className="text-sm text-muted-foreground">people</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Notifications */}
          <Card className="eco-card border-0">
            <CardHeader>
              <CardTitle className="text-base font-semibold">Notification Preferences</CardTitle>
              <CardDescription>Configure when and how you get alerted.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-5">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="notify-days">Alert me when items expire within</Label>
                <div className="flex items-center gap-3">
                  <Input
                    id="notify-days"
                    type="number"
                    min={1}
                    max={14}
                    className="w-24"
                    value={notifyDays}
                    onChange={(e) =>
                      setNotifyDays(Math.max(1, parseInt(e.target.value) || 3))
                    }
                  />
                  <span className="text-sm text-muted-foreground">days</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Items expiring within this window appear in Reminders.
                </p>
              </div>

              <Separator />

              <div className="flex items-center justify-between gap-4">
                <div className="flex flex-col gap-0.5">
                  <div className="flex items-center gap-2">
                    <Bell className="size-4 text-muted-foreground" />
                    <span className="text-sm font-medium text-foreground">
                      Weekly summary report
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Receive a weekly digest of your food usage.
                  </p>
                </div>
                <Switch
                  checked={weeklyReport}
                  onCheckedChange={setWeeklyReport}
                  aria-label="Toggle weekly report"
                />
              </div>
            </CardContent>
          </Card>

          <Button onClick={handleSave} className="self-start rounded-xl px-6">
            <Save data-icon="inline-start" />
            Save Changes
          </Button>
        </div>
      </div>
    </div>
  )
}
