"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import {
  LayoutDashboard,
  Briefcase,
  TrendingUp,
  Trophy,
  Zap,
  Settings,
  LogOut,
  Share2,
  Menu,
  X
} from "lucide-react"
import { useState, useEffect } from "react"
import { signOut } from "next-auth/react"
import { ShareModal } from "@/components/social/ShareModal"

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/portfolio", label: "Portfolio", icon: Briefcase },
  { href: "/signals", label: "AI Signals", icon: Zap },
  { href: "/leaderboard", label: "Leaderboard", icon: TrendingUp },
  { href: "/tournaments", label: "Tournaments", icon: Trophy },
]

export function AppHeader() {
  const pathname = usePathname()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [shareModalOpen, setShareModalOpen] = useState(false)
  const [userAlias, setUserAlias] = useState<string | undefined>(undefined)

  useEffect(() => {
    const fetchUserAlias = async () => {
      try {
        const res = await fetch("/api/accounts/me")
        const data = await res.json()
        if (data.success && data.account?.user?.alias) {
          setUserAlias(data.account.user.alias)
        }
      } catch (err) {
        console.warn("Could not fetch user alias")
      }
    }
    fetchUserAlias()
  }, [])

  const isActive = (href: string) => pathname?.startsWith(href)

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-300 bg-white shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
              Revix
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const active = isActive(item.href)
              return (
                <Link key={item.href} href={item.href}>
                  <Button
                    variant={active ? "default" : "ghost"}
                    className={
                      active
                        ? "bg-blue-600 text-white hover:bg-blue-700 font-semibold"
                        : "text-gray-700 hover:bg-gray-100 hover:text-gray-900 font-medium"
                    }
                  >
                    <Icon className="h-4 w-4 mr-2" />
                    {item.label}
                  </Button>
                </Link>
              )
            })}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-2">
            <Link href="/settings">
              <Button
                variant="ghost"
                size="icon"
                className="text-gray-700 hover:bg-gray-100 hover:text-gray-900"
              >
                <Settings className="h-5 w-5" />
              </Button>
            </Link>
            <Button
              variant="ghost"
              size="icon"
              className="text-gray-700 hover:bg-gray-100 hover:text-gray-900"
              onClick={() => setShareModalOpen(true)}
            >
              <Share2 className="h-5 w-5" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="text-gray-700 border-gray-300 hover:bg-gray-100 hover:text-gray-900 font-medium"
              onClick={() => signOut({ callbackUrl: "/" })}
            >
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden text-gray-700 hover:text-gray-900 p-2"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200 py-4 space-y-2 bg-white">
            {navItems.map((item) => {
              const Icon = item.icon
              const active = isActive(item.href)
              return (
                <Link key={item.href} href={item.href} onClick={() => setMobileMenuOpen(false)}>
                  <div
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium ${
                      active
                        ? "bg-blue-600 text-white"
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    {item.label}
                  </div>
                </Link>
              )
            })}
            <div className="border-t border-gray-200 pt-2 mt-2 space-y-2">
              <Link href="/settings" onClick={() => setMobileMenuOpen(false)}>
                <div className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg font-medium">
                  <Settings className="h-5 w-5" />
                  Settings
                </div>
              </Link>
              <button
                onClick={() => {
                  setShareModalOpen(true)
                  setMobileMenuOpen(false)
                }}
                className="w-full flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg font-medium"
              >
                <Share2 className="h-5 w-5" />
                Invite Friends
              </button>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="w-full flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg font-medium"
              >
                <LogOut className="h-5 w-5" />
                Sign Out
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Share Modal */}
      <ShareModal
        open={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        userAlias={userAlias}
      />
    </header>
  )
}
