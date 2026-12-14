type BadgeVariant =
  | "draft"
  | "sent"
  | "accepted"
  | "rejected"
  | "paid"
  | "overdue"
  | "expired"
  | "cancelled"
  | "active"
  | "inactive"
  | "prospect"
  | "conversation"
  | "proposal"
  | "customer"
  | "concept"
  | "afgerond"
  | "gepauzeerd"

const styles: Record<BadgeVariant, { bg: string; color: string }> = {
  draft: { bg: "var(--border)", color: "var(--muted)" },
  sent: { bg: "var(--accent-soft)", color: "var(--accent-text)" },
  accepted: { bg: "var(--success-soft)", color: "var(--success)" },
  rejected: { bg: "var(--danger-soft)", color: "var(--danger)" },
  paid: { bg: "var(--success-soft)", color: "var(--success)" },
  overdue: { bg: "var(--cta-soft)", color: "var(--cta)" },
  expired: { bg: "var(--warning-soft)", color: "var(--warning)" },
  cancelled: { bg: "var(--neutral-soft)", color: "var(--muted)" },
  active: { bg: "var(--success-soft)", color: "var(--success)" },
  inactive: { bg: "var(--border)", color: "var(--muted)" },
  prospect: { bg: "var(--border)", color: "var(--muted)" },
  conversation: { bg: "var(--accent-soft)", color: "var(--accent-text)" },
  proposal: { bg: "var(--warning-soft)", color: "var(--warning)" },
  customer: { bg: "var(--success-soft)", color: "var(--success)" },
  concept: { bg: "var(--border)", color: "var(--muted)" },
  afgerond: { bg: "var(--success-soft)", color: "var(--success)" },
  gepauzeerd: { bg: "var(--warning-soft)", color: "var(--warning)" },
}

const labels: Record<string, string> = {
  draft: "Concept",
  sent: "Verzonden",
  accepted: "Geaccepteerd",
  rejected: "Afgewezen",
  paid: "Betaald",
  overdue: "Verlopen",
  expired: "Vervallen",
  cancelled: "Geannuleerd",
  active: "Actief",
  inactive: "Inactief",
  prospect: "Prospect",
  conversation: "Conversation",
  proposal: "Proposal",
  customer: "Customer",
  concept: "Concept",
  afgerond: "Afgerond",
  gepauzeerd: "Gepauzeerd",
}

interface BadgeProps {
  status: string
  className?: string
}

export function Badge({ status, className = "" }: BadgeProps) {
  const style = styles[status as BadgeVariant] || { bg: "var(--border)", color: "var(--muted)" }
  const label = labels[status] || status

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${className}`}
      style={{ background: style.bg, color: style.color }}
    >
      {label}
    </span>
  )
}
