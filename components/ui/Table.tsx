"use client"

import React from "react"

interface TableProps {
  children: React.ReactNode
  className?: string
}

export function Table({ children, className = "" }: TableProps) {
  return (
    <div className={`w-full overflow-x-auto ${className}`}>
      <table className="w-full border-collapse">{children}</table>
    </div>
  )
}

export function Thead({ children }: { children: React.ReactNode }) {
  return <thead>{children}</thead>
}

export function Tbody({ children }: { children: React.ReactNode }) {
  return <tbody>{children}</tbody>
}

export function Th({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <th
      className={`px-4 py-3 text-left text-xs font-medium ${className}`}
      style={{ background: "var(--surface-2)", color: "var(--muted)", borderBottom: "1px solid var(--border)" }}
    >
      {children}
    </th>
  )
}

export function Tr({
  children,
  onClick,
  href,
  className = "",
}: {
  children: React.ReactNode
  onClick?: () => void
  href?: string
  className?: string
}) {
  const handleClick = onClick ?? (href ? () => { window.location.href = href } : undefined)
  const clickable = !!handleClick

  return (
    <tr
      className={`transition-colors ${clickable ? "cursor-pointer" : ""} ${className}`}
      style={{ borderBottom: "1px solid var(--border)" }}
      onClick={handleClick}
      onMouseEnter={(e) => {
        if (clickable) (e.currentTarget as HTMLElement).style.background = "var(--hover)"
      }}
      onMouseLeave={(e) => {
        if (clickable) (e.currentTarget as HTMLElement).style.background = "transparent"
      }}
    >
      {children}
    </tr>
  )
}

export function Td({ children, className = "", style }: { children: React.ReactNode; className?: string; style?: React.CSSProperties }) {
  return (
    <td className={`px-4 py-3 text-sm ${className}`} style={{ color: "var(--text)", ...style }}>
      {children}
    </td>
  )
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: React.ReactNode
  title: string
  description?: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      {icon && <div className="mb-4 opacity-40" style={{ color: "var(--accent-text)" }}>{icon}</div>}
      <h3 className="text-lg font-semibold mb-1" style={{ color: "var(--text)" }}>{title}</h3>
      {description && <p className="text-sm mb-4" style={{ color: "var(--muted)" }}>{description}</p>}
      {action}
    </div>
  )
}
