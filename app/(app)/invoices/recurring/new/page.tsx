import { getCustomers } from "@/lib/actions/customers"
import { RecurringInvoiceForm } from "@/components/invoices/RecurringInvoiceForm"

export const dynamic = "force-dynamic"

export default async function NewRecurringInvoicePage() {
  const customers = await getCustomers()

  return (
    <div className="space-y-6 max-w-4xl">
      <h1 className="text-2xl font-bold" style={{ color: "var(--text)" }}>Nieuwe terugkerende factuur</h1>
      <RecurringInvoiceForm customers={customers} />
    </div>
  )
}
