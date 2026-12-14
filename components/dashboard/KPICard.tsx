interface KPICardProps {
  label: string
  value: string | number
  unit?: string
  icon?: React.ReactNode
  trend?: string
}

export function KPICard({ label, value, unit, icon, trend }: KPICardProps) {
  return (
    <div
      className="rounded-2xl p-5"
      style={{ background: "var(--surface)", border: "1px solid var(--border)", boxShadow: "var(--shadow-card)" }}
    >
      <div className="flex items-start justify-between mb-3">
        <p style={{ color: "var(--muted)", fontSize: "13px", fontWeight: 500 }}>
          {label}
        </p>
        {icon && <div className="rounded-lg p-2 -mt-1.5 -mr-1" style={{ background: "var(--accent-soft)", color: "var(--accent-text)" }}>{icon}</div>}
      </div>
      <div className="flex items-end gap-1">
        <span
          className="text-3xl font-semibold leading-none tracking-tight tabular-nums"
          style={{ color: "var(--text)" }}
        >
          {value}
        </span>
        {unit && (
          <span
            className="text-sm mb-0.5"
            style={{ color: "var(--muted)" }}
          >
            {unit}
          </span>
        )}
      </div>
      {trend && (
        <p className="mt-2 text-xs" style={{ color: "var(--muted)" }}>{trend}</p>
      )}
    </div>
  )
}
