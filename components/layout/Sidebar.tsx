"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Users,
  MessageSquare,
  FileText,
  Receipt,
  Settings,
  X,
  FolderKanban,
  UserCog,
  RefreshCcw,
} from "lucide-react"

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/customers", label: "Klanten", icon: Users },
  { href: "/projects", label: "Projecten", icon: FolderKanban },
  { href: "/exploitatie", label: "Exploitatie", icon: RefreshCcw },
  { href: "/contacts", label: "Contacten", icon: MessageSquare },
  { href: "/quotes", label: "Offertes", icon: FileText },
  { href: "/invoices", label: "Facturen", icon: Receipt },
  { href: "/employees", label: "Medewerkers", icon: UserCog },
  { href: "/settings", label: "Instellingen", icon: Settings },
]

interface SidebarProps {
  isOpen?: boolean
  onClose?: () => void
}

export function Sidebar({ isOpen = true, onClose }: SidebarProps) {
  const pathname = usePathname()

  return (
    <>
      {/* Mobile overlay */}
      {onClose && isOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          style={{ background: "var(--overlay)" }}
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed left-0 top-0 h-full z-50 flex flex-col transition-transform duration-300
          ${onClose ? (isOpen ? "translate-x-0" : "-translate-x-full") : "translate-x-0"}
          lg:relative lg:translate-x-0`}
        style={{ width: "240px", background: "var(--surface)", borderRight: "1px solid var(--border)" }}
      >
        {/* Logo */}
        <div className="px-6 pt-6 pb-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-lg font-semibold tracking-tight">
                <span style={{ color: "var(--accent-text)" }}>AI</span>
                <span style={{ color: "var(--text)" }}>-Group.nl</span>
              </div>
            </div>
            {onClose && (
              <button onClick={onClose} className="lg:hidden" style={{ color: "var(--muted)" }}>
                <X size={18} />
              </button>
            )}
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors relative ${isActive ? "" : "hover:!bg-[var(--hover)]"}`}
                style={{
                  background: isActive ? "var(--accent-soft)" : undefined,
                  color: isActive ? "var(--accent-text)" : "var(--muted)",
                }}
              >
                <Icon size={16} />
                {item.label}
              </Link>
            )
          })}
        </nav>

        {/* Footer */}
        <div
          className="px-6 py-4"
          style={{ borderTop: "1px solid var(--border)" }}
        >
          <p className="text-xs" style={{ color: "var(--muted)" }}>
            AI-first · We ship fast
          </p>
        </div>
      </aside>
    </>
  )
}
