import Link from "next/link"
import { ArrowLeft, Plus } from "lucide-react"
import { getRecurringInvoices } from "@/lib/actions/recurring-invoices"
import { Card, CardBody } from "@/components/ui/Card"
import { Button } from "@/components/ui/Button"
import { formatCurrency, formatDate } from "@/lib/utils/formatters"
import { calculateTotals } from "@/lib/utils/calculations"
import { FREQUENCY_LABELS } from "@/lib/recurring/schedule"

export const dynamic = "force-dynamic"

export default async function RecurringInvoicesPage() {
  const items = await getRecurringInvoices()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "var(--text)" }}>Terugkerende facturen</h1>
          <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>
            Worden elke ochtend automatisch verwerkt
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/invoices">
            <Button variant="secondary" size="sm"><ArrowLeft size={14} />Facturen</Button>
          </Link>
          <Link href="/invoices/recurring/new">
            <Button size="sm"><Plus size={14} />Nieuw</Button>
          </Link>
        </div>
      </div>

      <Card>
        {items.length === 0 ? (
          <CardBody>
            <p className="text-sm text-center py-8" style={{ color: "var(--muted)" }}>
              Nog geen terugkerende facturen.
            </p>
          </CardBody>
        ) : (
          <div className="divide-y" style={{ borderColor: "var(--border)" }}>
            {items.map((item) => (
              <Link
                key={item.id}
                href={`/invoices/recurring/${item.id}`}
                className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-[var(--hover)]"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium" style={{ color: "var(--text)" }}>{item.title}</p>
                  <p className="text-xs mt-0.5" style={{ color: "var(--muted)" }}>
                    {item.customer.companyName} · {FREQUENCY_LABELS[item.frequency]} ·{" "}
                    {item.autoSend ? "automatisch versturen" : "concept"}
                  </p>
                  {item.lastError && (
                    <p className="text-xs mt-0.5" style={{ color: "var(--danger)" }}>{item.lastError}</p>
                  )}
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-semibold" style={{ color: "var(--text)" }}>
                    {formatCurrency(calculateTotals(item.lines).total)}
                  </p>
                  <p className="text-xs mt-0.5" style={{ color: "var(--muted)" }}>
                    {item.active ? `Volgende: ${formatDate(item.nextRunDate)}` : "Inactief"}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
