"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/utils/helpers"
import { useAuth, useLanguage } from "@/contexts"
import { Button } from "@/components/ui/button"
import { ModeToggle } from "@/components/layout/mode-toggle"
import { 
  LayoutDashboard, 
  Users, 
  CreditCard, 
  Dumbbell, 
  UserCog, 
  Package, 
  Menu,
  ChevronLeft,
  LogOut,
  Settings,
  BarChart3,
  DollarSign
} from "lucide-react"

interface SidebarProps extends React.HTMLAttributes<HTMLDivElement> {
  isCollapsed: boolean;
  setIsCollapsed: (value: boolean) => void;
}

export function Sidebar({ className, isCollapsed, setIsCollapsed }: SidebarProps) {
  const pathname = usePathname()
  const { user, logout } = useAuth()
  const { t } = useLanguage()
  const [isMobileOpen, setIsMobileOpen] = React.useState(false)

  const routes = [
    {
      label: t('dashboard'),
      icon: LayoutDashboard,
      href: "/dashboard",
    },
    {
      label: t('members'),
      icon: Users,
      href: "/dashboard/members",
    },
    {
      label: t('memberships'),
      icon: CreditCard,
      href: "/dashboard/memberships",
    },
    {
      label: t('payments'),
      icon: DollarSign, // Need to import DollarSign
      href: "/dashboard/payments",
    },
    {
      label: t('sessions'),
      icon: Dumbbell,
      href: "/dashboard/pt-sessions",
    },
    {
      label: t('trainers'),
      icon: UserCog,
      href: "/dashboard/trainers",
    },
    {
      label: t('packages'),
      icon: Package,
      href: "/dashboard/packages",
    },
    {
      label: t('reports'),
      icon: BarChart3,
      href: "/dashboard/reports",
    },
    {
      label: t('settings'),
      icon: Settings,
      href: "/dashboard/settings",
    },
  ]

  const toggleCollapse = () => {
    setIsCollapsed(!isCollapsed)
  }

  const handleLogout = async () => {
    await logout()
  }

  const userInitials = user?.name 
    ? user.name.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase() 
    : 'U'

  return (
    <>
      {/* Mobile Trigger */}
      <div className="md:hidden fixed top-4 left-4 z-50">
        <Button variant="outline" size="icon" onClick={() => setIsMobileOpen(!isMobileOpen)} className="bg-background/80 backdrop-blur-sm border-muted-foreground/20 shadow-sm">
          <Menu className="h-4 w-4" />
        </Button>
      </div>

      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <div
        className={cn(
          "fixed top-0 left-0 h-full bg-slate-900 text-slate-50 transition-all duration-300 ease-in-out z-50 border-r border-slate-800 shadow-xl",
          isCollapsed ? "w-16" : "w-64",
          isMobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0",
          className
        )}
      >
        <div className="flex flex-col h-full">
          {/* Header/Logo */}
          <div className={cn("flex items-center h-16 px-4 border-b border-slate-800", isCollapsed ? "justify-center" : "justify-between")}>
            {!isCollapsed && (
              <div className="flex items-center gap-2 overflow-hidden">
                <div className="p-1.5 bg-primary rounded-lg">
                   <Dumbbell className="h-5 w-5 text-primary-foreground" />
                </div>
                <span className="text-xl font-bold tracking-tight text-white uppercase">GymSys</span>
              </div>
            )}
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={toggleCollapse}
              className="hidden md:flex text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
            >
              {isCollapsed ? <Menu className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </Button>
          </div>

          {/* Navigation */}
          <div className="flex-1 py-6 overflow-y-auto custom-scrollbar">
            <nav className="space-y-1 px-3">
              {routes.map((route) => {
                const isActive = pathname === route.href;
                return (
                  <Link
                    key={route.href}
                    href={route.href}
                    className={cn(
                      "flex items-center p-2.5 rounded-lg transition-all duration-200 group relative",
                      isActive 
                        ? "bg-primary text-primary-foreground shadow-md shadow-primary/20" 
                        : "text-slate-400 hover:bg-slate-800 hover:text-slate-100",
                      isCollapsed ? "justify-center" : "justify-start"
                    )}
                    onClick={() => setIsMobileOpen(false)}
                  >
                    <route.icon className={cn("h-5 w-5 flex-shrink-0 transition-transform duration-200 group-hover:scale-110", isActive ? "text-primary-foreground" : "text-slate-400 group-hover:text-slate-100")} />
                    {!isCollapsed && (
                      <span className="ml-3 text-sm font-medium">
                        {route.label}
                      </span>
                    )}
                    
                    {/* Tooltip for collapsed state */}
                    {isCollapsed && (
                      <div className="absolute left-14 bg-slate-800 text-slate-100 text-xs px-2.5 py-1.5 rounded-md opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 whitespace-nowrap border border-slate-700 shadow-xl">
                        {route.label}
                      </div>
                    )}
                  </Link>
                )
              })}
            </nav>
          </div>

          {/* Footer / User Profile & Toggles */}
          <div className="p-4 bg-slate-950/40 border-t border-slate-800">
            <div className={cn("flex items-center justify-between gap-3", isCollapsed ? "flex-col" : "")}>
              <div className={cn("flex items-center gap-3 overflow-hidden", isCollapsed ? "justify-center" : "")}>
                <div className="h-9 w-9 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-primary text-sm font-bold shrink-0">
                  {userInitials}
                </div>
                {!isCollapsed && (
                  <div className="flex flex-col min-w-0">
                    <span className="text-sm font-semibold text-white truncate">{user?.name || 'Admin'}</span>
                    <span className="text-[10px] text-slate-500 truncate uppercase tracking-wider font-bold">{user?.role || 'Administrator'}</span>
                  </div>
                )}
              </div>
              
              <div className={cn("flex items-center gap-1.5", isCollapsed ? "flex-col mt-2" : "")}>
                <ModeToggle />
                {!isCollapsed && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleLogout}
                    className="h-9 w-9 text-slate-400 hover:text-destructive hover:bg-destructive/10 transition-colors"
                    title={t('logout')}
                  >
                    <LogOut className="h-[1.1rem] w-[1.1rem]" />
                    <span className="sr-only">{t('logout')}</span>
                  </Button>
                )}
              </div>
            </div>
            
            {isCollapsed && (
              <Button
                variant="ghost"
                size="icon"
                onClick={handleLogout}
                className="w-full h-10 mt-2 text-slate-500 hover:text-destructive hover:bg-destructive/10 transition-colors"
                title={t('logout')}
              >
                <LogOut className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
