import Link from "next/link"
import type { Health, ProjectInsight } from "@/lib/insights/projects"
import { formatCurrency, formatNumber } from "@/lib/utils/formatters"
import { CheckCircle2, AlertTriangle, XCircle, CircleDashed } from "lucide-react"

export const HEALTH: Record<Health, { label: string; color: string; bg: string; Icon: typeof CheckCircle2 }> = {
  "op-koers": { label: "Op koers", color: "var(--success)", bg: "var(--success-soft)", Icon: CheckCircle2 },
  "let-op": { label: "Let op", color: "var(--warning)", bg: "var(--warning-soft)", Icon: AlertTriangle },
  "over-budget": { label: "Over budget", color: "var(--danger)", bg: "var(--danger-soft)", Icon: XCircle },
  "geen-budget": { label: "Geen budget", color: "var(--muted)", bg: "var(--border)", Icon: CircleDashed },
}

export function HealthBadge({ health }: { health: Health }) {
  const h = HEALTH[health]
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold" style={{ background: h.bg, color: h.color }}>
      <h.Icon size={12} />
      {h.label}
    </span>
  )
}

export function barColor(pct: number | null): string {
  if (pct === null) return "var(--border)"
  if (pct > 100) return "var(--danger)"
  if (pct > 90) return "var(--warning)"
  return "var(--success)"
}

/** Voortgangsbalk met optioneel tijd-markering (verstreken % van de looptijd) */
export function ProgressBar({ pct, marker, height = 6 }: { pct: number | null; marker?: number | null; height?: number }) {
  return (
    <div className="relative rounded-full overflow-hidden" style={{ background: "var(--border)", height }}>
      <div className="h-full rounded-full" style={{ width: `${Math.min(pct ?? 0, 100)}%`, background: barColor(pct) }} />
      {marker !== null && marker !== undefined && marker >= 0 && marker <= 100 && (
        <div className="absolute top-0 bottom-0" style={{ left: `${marker}%`, width: 2, background: "var(--text)", opacity: 0.7 }} title={`Tijd verstreken: ${Math.round(marker)}%`} />
      )}
    </div>
  )
}

function Metric({ label, used, budget, pct, marker, money }: { label: string; used: number; budget: number; pct: number | null; marker?: number | null; money?: boolean }) {
  const fmt = (v: number) => (money ? formatCurrency(v) : `${formatNumber(v)} u`)
  return (
    <div className="min-w-[140px]">
      <div className="flex items-baseline justify-between gap-2 mb-1">
        <span className="text-[11px]" style={{ color: "var(--muted)" }}>{label}</span>
        <span className="text-xs font-mono" style={{ color: "var(--text)" }}>
          {fmt(used)}
          <span style={{ color: "var(--muted)" }}> / {budget > 0 ? fmt(budget) : "—"}</span>
        </span>
      </div>
      <ProgressBar pct={pct} marker={marker} />
      <p className="text-[11px] mt-1" style={{ color: pct !== null ? barColor(pct) : "var(--muted)" }}>
        {pct !== null ? `${Math.round(pct)}%` : "geen budget"}
      </p>
    </div>
  )
}

export function ProjectProgressList({ projects, compact = false }: { projects: ProjectInsight[]; compact?: boolean }) {
  if (projects.length === 0) {
    return <p className="px-6 py-8 text-sm text-center" style={{ color: "var(--muted)" }}>Geen actieve projecten</p>
  }
  return (
    <div className="divide-y" style={{ borderColor: "var(--border)" }}>
      {projects.map((p) => (
        <Link key={p.id} href={`/projects/${p.id}`} className="block hover:bg-[var(--hover)] transition-colors">
          <div className="px-6 py-4">
            <div className="flex items-start justify-between gap-4 flex-wrap mb-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-mono" style={{ color: "var(--accent-text)" }}>{p.projectNumber}</span>
                  <span className="text-sm font-medium truncate" style={{ color: "var(--text)" }}>{p.name}</span>
                  <HealthBadge health={p.health} />
                </div>
                <p className="text-xs mt-0.5" style={{ color: "var(--muted)" }}>
                  {p.customerName ?? "Geen klant"} · {p.healthReason}
                  {p.daysLeft !== null && (p.daysLeft >= 0 ? ` · nog ${p.daysLeft} dagen` : ` · ${-p.daysLeft} dagen over einddatum`)}
                </p>
              </div>
              {!compact && (
                <div className="text-right text-xs shrink-0" style={{ color: "var(--muted)" }}>
                  <p>Tempo <span className="font-mono" style={{ color: "var(--text)" }}>{formatNumber(p.hoursPerWeekActual)} u/wk</span>
                    {p.hoursPerWeekNeeded !== null && <> · nodig <span className="font-mono" style={{ color: p.hoursPerWeekNeeded > p.hoursPerWeekActual * 1.2 ? "var(--warning)" : "var(--text)" }}>{formatNumber(p.hoursPerWeekNeeded)} u/wk</span></>}
                  </p>
                  <p className="mt-0.5">
                    Laatste 7 dgn <span className="font-mono" style={{ color: "var(--text)" }}>{formatNumber(p.hoursLast7)} u</span>
                    {p.forecastHours !== null && <> · prognose <span className="font-mono" style={{ color: p.hoursBudget > 0 && p.forecastHours > p.hoursBudget ? "var(--danger)" : "var(--text)" }}>{formatNumber(Math.round(p.forecastHours))} u</span></>}
                  </p>
                </div>
              )}
            </div>
            <div className={`grid gap-4 ${compact ? "grid-cols-2 md:grid-cols-3" : "grid-cols-2 md:grid-cols-4"}`}>
              <Metric label="Uren" used={p.hoursUsed} budget={p.hoursBudget} pct={p.hoursPct} marker={p.timePct} />
              <Metric label="Kosten" used={p.costsUsed} budget={p.costsBudget} pct={p.costsPct} marker={p.timePct} money />
              <Metric label="Omzet" used={p.revenueActual} budget={p.revenueBudget} pct={p.revenuePct} money />
              {!compact && (
                <div className="min-w-[140px]">
                  <div className="flex items-baseline justify-between gap-2 mb-1">
                    <span className="text-[11px]" style={{ color: "var(--muted)" }}>Tijd</span>
                    <span className="text-xs font-mono" style={{ color: "var(--text)" }}>{p.timePct !== null ? `${Math.round(Math.max(0, p.timePct))}%` : "—"}</span>
                  </div>
                  <ProgressBar pct={p.timePct !== null ? Math.max(0, p.timePct) : null} />
                  <p className="text-[11px] mt-1" style={{ color: "var(--muted)" }}>
                    {p.timePct !== null ? "van de looptijd verstreken" : "geen start/einddatum"}
                  </p>
                </div>
              )}
            </div>
          </div>
        </Link>
      ))}
    </div>
  )
}
