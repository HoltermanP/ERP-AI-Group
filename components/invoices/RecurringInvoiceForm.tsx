"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Input, Select } from "@/components/ui/Input"
import { Button } from "@/components/ui/Button"
import { Card, CardHeader, CardBody } from "@/components/ui/Card"
import { QuoteLineEditor, type LineItem } from "@/components/quotes/QuoteLineEditor"
import { saveRecurringInvoice } from "@/lib/actions/recurring-invoices"
import { FREQUENCY_LABELS, todayInAmsterdam } from "@/lib/recurring/schedule"
import type { Customer, RecurringInvoice } from "@/lib/db/schema"

interface Props {
  customers: Customer[]
  item?: RecurringInvoice
}

export function RecurringInvoiceForm({ customers, item }: Props) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [lines, setLines] = useState<LineItem[]>(item?.lines ?? [])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSaving(true)
    setError("")
    const fd = new FormData(e.currentTarget)
    const text = (name: string) => String(fd.get(name) ?? "").trim()

    const result = await saveRecurringInvoice(item?.id ?? null, {
      customerId: Number(text("customerId")),
      title: text("title"),
      lines: lines.map(({ description, quantity, unit, unitPrice, btwPercentage }) => ({
        description,
        quantity,
        unit,
        unitPrice,
        btwPercentage,
      })),
      frequency: text("frequency"),
      nextRunDate: text("nextRunDate"),
      endDate: text("endDate") || null,
      recipientEmail: text("recipientEmail") || null,
      autoSend: text("autoSend") === "yes",
      active: fd.get("active") === "on",
    })

    if (result.success) {
      router.push("/invoices/recurring")
      router.refresh()
    } else {
      setError(result.error)
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <p className="text-sm" style={{ color: "var(--danger)" }}>
          {error}
        </p>
      )}

      <Card>
        <CardHeader>
          <h2 className="font-semibold text-sm" style={{ color: "var(--text)" }}>Gegevens</h2>
        </CardHeader>
        <CardBody>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <Input
                label="Titel *"
                name="title"
                defaultValue={item?.title}
                placeholder="Licentie BidMind {{periode}}"
                hint="{{periode}} wordt vervangen door bijv. januari 2027, ook in de factuurregels."
                required
              />
            </div>
            <Select
              label="Klant *"
              name="customerId"
              defaultValue={item?.customerId ?? ""}
              options={[
                { value: "", label: "Selecteer klant..." },
                ...customers.map((c) => ({ value: String(c.id), label: c.companyName })),
              ]}
              required
            />
            <Input
              label="Ontvanger (leeg = e-mailadres van de klant)"
              name="recipientEmail"
              type="text"
              defaultValue={item?.recipientEmail ?? ""}
            />
            <Select
              label="Frequentie"
              name="frequency"
              defaultValue={item?.frequency ?? "monthly"}
              options={Object.entries(FREQUENCY_LABELS).map(([value, label]) => ({ value, label }))}
            />
            <Select
              label="Verzenden"
              name="autoSend"
              defaultValue={item?.autoSend ? "yes" : "no"}
              options={[
                { value: "no", label: "Als concept klaarzetten" },
                { value: "yes", label: "Automatisch versturen" },
              ]}
            />
            <Input
              label="Volgende factuurdatum *"
              name="nextRunDate"
              type="date"
              defaultValue={item?.nextRunDate ?? todayInAmsterdam()}
              required
            />
            <Input label="Einddatum (optioneel)" name="endDate" type="date" defaultValue={item?.endDate ?? ""} />
            <label className="flex items-center gap-3 text-sm md:col-span-2" style={{ color: "var(--text)" }}>
              <input type="checkbox" name="active" defaultChecked={item?.active ?? true} />
              Actief
            </label>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="font-semibold text-sm" style={{ color: "var(--text)" }}>Factuurregels</h2>
        </CardHeader>
        <CardBody>
          <QuoteLineEditor initialLines={item?.lines} onChange={(l) => setLines(l)} />
        </CardBody>
      </Card>

      <div className="flex gap-3">
        <Button type="submit" loading={saving}>
          {item ? "Wijzigingen opslaan" : "Aanmaken"}
        </Button>
        <Button type="button" variant="secondary" onClick={() => router.back()}>
          Annuleren
        </Button>
      </div>
    </form>
  )
}
