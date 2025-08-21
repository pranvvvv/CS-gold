"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Receipt, Package, Users, BarChart3, Settings, Menu, X, TrendingUp } from "lucide-react"
import { cn } from "@/lib/utils"

const navigation = [
  { name: "POS", href: "/pos", icon: Receipt },
  {
    name: "Inventory",
    href: "/inventory",
    icon: Package,
    subItems: [
      { name: "Overview", href: "/inventory" },
      { name: "Products", href: "/inventory/products" },
      { name: "Stock Movements", href: "/inventory/stock-movements" },
    ],
  },
  { name: "Customers", href: "/customers", icon: Users },
  {
    name: "Reports",
    href: "/reports",
    icon: BarChart3,
    subItems: [
      { name: "Dashboard", href: "/reports" },
      { name: "Sales Reports", href: "/reports/sales" },
      { name: "Inventory Reports", href: "/reports/inventory" },
    ],
  },
  { name: "Settings", href: "/settings", icon: Settings },
]

export function Sidebar() {
  const [isOpen, setIsOpen] = useState(false)
  const [expandedItems, setExpandedItems] = useState<string[]>(["Inventory", "Reports"])
  const pathname = usePathname()
  const router = useRouter()

  const toggleExpanded = (itemName: string) => {
    setExpandedItems((prev) =>
      prev.includes(itemName) ? prev.filter((item) => item !== itemName) : [...prev, itemName],
    )
  }

  return (
    <>
      {/* Mobile menu button */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed top-4 left-4 z-50 md:hidden"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </Button>

      {/* Sidebar */}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200 transform transition-transform duration-200 ease-in-out md:translate-x-0 md:static md:inset-0",
          isOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-center h-16 px-4 border-b border-slate-200">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-lg flex items-center justify-center">
                <span className="text-sm font-bold text-white">CS</span>
              </div>
              <span className="text-xl font-semibold text-slate-800">Chandrashekar gold </span>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-2">
            {navigation.map((item) => {
              const isActive =
                pathname === item.href || (item.subItems && item.subItems.some((sub) => pathname === sub.href))
              const isExpanded = expandedItems.includes(item.name)

              return (
                <div key={item.name}>
                  <div
                    className={cn(
                      "flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer",
                      isActive
                        ? "bg-yellow-50 text-yellow-700 border border-yellow-200"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                    )}
                    onClick={() => {
                      if (item.subItems) {
                        toggleExpanded(item.name)
                      } else {
                        setIsOpen(false)
                        router.push(item.href)
                      }
                    }}
                  >
                    <item.icon className="w-5 h-5 mr-3" />
                    {item.name}
                    {item.subItems && (
                      <TrendingUp
                        className={cn("w-4 h-4 ml-auto transition-transform", isExpanded ? "rotate-90" : "rotate-0")}
                      />
                    )}
                  </div>

                  {/* Sub-items */}
                  {item.subItems && isExpanded && (
                    <div className="ml-8 mt-2 space-y-1">
                      {item.subItems.map((subItem) => {
                        const isSubActive = pathname === subItem.href
                        return (
                          <Link
                            key={subItem.href}
                            href={subItem.href}
                            className={cn(
                              "block px-3 py-2 text-sm rounded-lg transition-colors",
                              isSubActive
                                ? "bg-yellow-50 text-yellow-700"
                                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                            )}
                            onClick={() => setIsOpen(false)}
                          >
                            {subItem.name}
                          </Link>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            })}
          </nav>
        </div>
      </div>

      {/* Overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-30 bg-black bg-opacity-50 md:hidden" onClick={() => setIsOpen(false)} />
      )}
    </>
  )
}
