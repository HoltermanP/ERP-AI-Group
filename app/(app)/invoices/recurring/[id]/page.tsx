import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { getCustomers } from "@/lib/actions/customers"
import { deleteRecurringInvoice, getRecurringInvoice } from "@/lib/actions/recurring-invoices"
import { RecurringInvoiceForm } from "@/components/invoices/RecurringInvoiceForm"
import { Card, CardHeader, CardBody } from "@/components/ui/Card"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { formatDate } from "@/lib/utils/formatters"

export const dynamic = "force-dynamic"

export default async function RecurringInvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id)
  if (!Number.isInteger(id)) notFound()
  const [item, customers] = await Promise.all([getRecurringInvoice(id), getCustomers()])
  if (!item) notFound()

  async function remove() {
    "use server"
    await deleteRecurringInvoice(id)
    redirect("/invoices/recurring")
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <h1 className="text-2xl font-bold" style={{ color: "var(--text)" }}>{item.title}</h1>
      <RecurringInvoiceForm customers={customers} item={item} />

      {item.runs.length > 0 && (
        <Card>
          <CardHeader>
            <h2 className="font-semibold text-sm" style={{ color: "var(--text)" }}>Aangemaakte facturen</h2>
          </CardHeader>
          <div className="divide-y" style={{ borderColor: "var(--border)" }}>
            {item.runs.map((run) => (
              <div key={run.id} className="px-6 py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm" style={{ color: "var(--text)" }}>
                    {formatDate(run.periodDate)} ·{" "}
                    {run.invoice ? (
                      <Link href={`/invoices/${run.invoice.id}`} style={{ color: "var(--accent-text)" }}>
                        {run.invoice.invoiceNumber}
                      </Link>
                    ) : (
                      "geen factuur"
                    )}
                  </p>
                  {run.sendError && run.invoice?.status === "draft" && (
                    <p className="text-xs mt-0.5" style={{ color: "var(--danger)" }}>{run.sendError}</p>
                  )}
                </div>
                {run.invoice && <Badge status={run.invoice.status || "draft"} />}
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card>
        <CardBody>
          <form action={remove}>
            <p className="text-sm mb-3" style={{ color: "var(--muted)" }}>
              Verwijderen stopt de reeks. Al aangemaakte facturen blijven bestaan.
            </p>
            <Button type="submit" variant="danger" size="sm">Reeks verwijderen</Button>
          </form>
        </CardBody>
      </Card>
    </div>
  )
}
