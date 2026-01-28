"use client"

import * as React from "react"
import { User, KeyRound, LogOut, ChevronRight } from "lucide-react"
import { useAuth, useLanguage } from "@/contexts"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { authService } from "@/services"
import Link from "next/link"

export function UserSettingsPopover() {
  const { user, logout } = useAuth()
  const { t } = useLanguage()
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(false)

  const userInitials = user?.name
    ? user.name.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase()
    : 'U'

  const handlePasswordChange = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)

    const formData = new FormData(e.currentTarget)
    const currentPassword = formData.get('currentPassword') as string
    const newPassword = formData.get('newPassword') as string
    const confirmPassword = formData.get('confirmPassword') as string

    // Basic validation
    if (newPassword !== confirmPassword) {
      alert(t('passwords_do_not_match') || 'Passwords do not match')
      setIsLoading(false)
      return
    }

    if (newPassword.length < 6) {
      alert(t('password_too_short') || 'Password must be at least 6 characters')
      setIsLoading(false)
      return
    }

    try {
      await authService.changePassword({ oldPassword: currentPassword, newPassword })
      alert(t('password_changed_success') || 'Password changed successfully')
      setIsPasswordDialogOpen(false)
      // Reset form
      e.currentTarget.reset()
    } catch (error: any) {
      console.error('Password change error:', error)
      const errorMessage = error.response?.data?.message || error.message || (t('password_change_failed') || 'Failed to change password')
      alert(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            title={t('profile') || 'Profile'}
          >
            <div className="h-5 w-5 rounded-full bg-primary/30 border border-primary/50 flex items-center justify-center text-primary text-[10px] font-bold">
              {userInitials}
            </div>
            <span className="sr-only">{t('profile') || 'Profile'}</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel>
            <div className="flex flex-col space-y-1">
              <p className="text-sm font-medium leading-none">{user?.name || 'Admin'}</p>
              <p className="text-xs leading-none text-muted-foreground">{user?.email || 'admin@gym.com'}</p>
            </div>
          </DropdownMenuLabel>

          <DropdownMenuSeparator />

          <DropdownMenuItem asChild>
            <Link href="/dashboard/settings" className="cursor-pointer">
              <User className="mr-2 h-4 w-4" />
              {t('profile') || 'Profile'}
              <ChevronRight className="ml-auto h-4 w-4" />
            </Link>
          </DropdownMenuItem>

          <DropdownMenuItem
            className="cursor-pointer"
            onClick={() => setIsPasswordDialogOpen(true)}
          >
            <KeyRound className="mr-2 h-4 w-4" />
            {t('change_password') || 'Change Password'}
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            className="cursor-pointer text-destructive focus:text-destructive"
            onClick={logout}
          >
            <LogOut className="mr-2 h-4 w-4" />
            {t('logout')}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Change Password Dialog */}
      <Dialog open={isPasswordDialogOpen} onOpenChange={setIsPasswordDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{t('change_password') || 'Change Password'}</DialogTitle>
            <DialogDescription>
              {t('change_password_desc') || 'Enter your current password and a new password.'}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="currentPassword">{t('current_password') || 'Current Password'}</Label>
              <Input
                id="currentPassword"
                name="currentPassword"
                type="password"
                required
                placeholder="••••••••"
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="newPassword">{t('new_password') || 'New Password'}</Label>
              <Input
                id="newPassword"
                name="newPassword"
                type="password"
                required
                minLength={6}
                placeholder="••••••••"
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">{t('confirm_password') || 'Confirm Password'}</Label>
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                required
                minLength={6}
                placeholder="••••••••"
                disabled={isLoading}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsPasswordDialogOpen(false)}
                disabled={isLoading}
              >
                {t('cancel')}
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? (t('changing') || 'Changing...') : (t('change_password') || 'Change Password')}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
