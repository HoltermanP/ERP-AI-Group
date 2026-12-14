"use server"

import { eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { db } from "@/lib/db"
import { recurringInvoices, type RecurringInvoiceLine } from "@/lib/db/schema"
import { FREQUENCY_LABELS, todayInAmsterdam } from "@/lib/recurring/schedule"

export interface RecurringInvoiceInput {
  customerId: number
  title: string
  lines: RecurringInvoiceLine[]
  frequency: string
  nextRunDate: string
  endDate: string | null
  recipientEmail: string | null
  autoSend: boolean
  active: boolean
}

export async function getRecurringInvoices() {
  return db.query.recurringInvoices.findMany({
    with: { customer: true },
    orderBy: (t, { asc }) => [asc(t.nextRunDate)],
  })
}

export async function getRecurringInvoice(id: number) {
  return db.query.recurringInvoices.findFirst({
    where: eq(recurringInvoices.id, id),
    with: {
      customer: true,
      runs: { with: { invoice: true }, orderBy: (r, { desc }) => [desc(r.periodDate)] },
    },
  })
}

function validate(input: RecurringInvoiceInput): string | null {
  if (!input.customerId || !input.title.trim()) return "Klant en titel zijn verplicht."
  if (!input.lines.length || input.lines.some((l) => !l.description.trim())) {
    return "Elke factuurregel heeft een omschrijving nodig."
  }
  if (!FREQUENCY_LABELS[input.frequency]) return "Kies een frequentie."
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.nextRunDate)) return "Vul de volgende factuurdatum in."
  // Een datum in het verleden zou elke dag een oude periode factureren.
  if (input.active && input.nextRunDate < todayInAmsterdam()) {
    return "De volgende factuurdatum mag niet in het verleden liggen."
  }
  if (input.endDate && input.endDate < input.nextRunDate) {
    return "De einddatum ligt vóór de volgende factuurdatum."
  }
  return null
}

export async function saveRecurringInvoice(
  id: number | null,
  input: RecurringInvoiceInput
): Promise<{ success: true } | { success: false; error: string }> {
  const error = validate(input)
  if (error) return { success: false, error }

  const values = {
    ...input,
    anchorDay: Number(input.nextRunDate.slice(8, 10)),
    lastError: null,
    updatedAt: new Date(),
  }

  try {
    if (id) {
      // Ongewijzigde datum: houd de oorspronkelijke dag (bijv. 31) aan.
      const current = await db.query.recurringInvoices.findFirst({ where: eq(recurringInvoices.id, id) })
      if (current?.nextRunDate === input.nextRunDate) values.anchorDay = current.anchorDay
      await db.update(recurringInvoices).set(values).where(eq(recurringInvoices.id, id))
    } else {
      await db.insert(recurringInvoices).values(values)
    }
  } catch (e) {
    console.error("Error saving recurring invoice:", e)
    return { success: false, error: "Kon terugkerende factuur niet opslaan." }
  }

  revalidatePath("/invoices/recurring")
  return { success: true }
}

export async function deleteRecurringInvoice(id: number) {
  await db.delete(recurringInvoices).where(eq(recurringInvoices.id, id))
  revalidatePath("/invoices/recurring")
}
