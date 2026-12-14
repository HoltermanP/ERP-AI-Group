"use client"

import { UserButton } from "@clerk/nextjs"
import { Menu } from "lucide-react"

interface TopbarProps {
  onMenuClick?: () => void
  title?: string
}

export function Topbar({ onMenuClick, title }: TopbarProps) {
  return (
    <header
      className="flex items-center justify-between px-4 lg:px-6 h-14"
      style={{ background: "var(--surface)", borderBottom: "1px solid var(--border)" }}
    >
      <div className="flex items-center gap-3">
        <button
          className="lg:hidden p-2 rounded-lg"
          style={{ color: "var(--muted)" }}
          onClick={onMenuClick}
        >
          <Menu size={20} />
        </button>
        {title && (
          <h1 className="text-base font-semibold" style={{ color: "var(--text)" }}>
            {title}
          </h1>
        )}
      </div>
      <div className="flex items-center gap-3">
        <UserButton
          appearance={{
            elements: {
              avatarBox: "w-8 h-8",
            },
          }}
        />
      </div>
    </header>
  )
}
