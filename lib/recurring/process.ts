// Bewust geen "use server": dit mag alleen vanaf de server (cron) worden aangeroepen.
import { and, eq, isNull, lt, lte } from "drizzle-orm"
import { db } from "@/lib/db"
import { recurringInvoices, recurringInvoiceRuns } from "@/lib/db/schema"
import { createInvoice, getInvoice } from "@/lib/actions/invoices"
import { getCompanyProfile } from "@/lib/actions/company"
import { sendInvoiceEmail } from "@/lib/actions/email"
import { buildInvoiceEmailDraft } from "@/lib/email/templates"
import { fillPeriod, nextRunAfter, todayInAmsterdam } from "@/lib/recurring/schedule"

type Item = typeof recurringInvoices.$inferSelect

/** Na deze tijd geldt een claim zonder factuur als afgebroken en mag die opnieuw. */
const STALE_CLAIM_MS = 15 * 60 * 1000

export interface RunResult {
  id: number
  status: "sent" | "draft" | "send_failed" | "failed" | "skipped"
  invoiceId?: number
  error?: string
}

async function claimPeriod(item: Item): Promise<{ runId: number } | { done: boolean }> {
  const periodDate = item.nextRunDate

  const [fresh] = await db
    .insert(recurringInvoiceRuns)
    .values({ recurringInvoiceId: item.id, periodDate })
    .onConflictDoNothing()
    .returning()
  if (fresh) return { runId: fresh.id }

  const samePeriod = and(
    eq(recurringInvoiceRuns.recurringInvoiceId, item.id),
    eq(recurringInvoiceRuns.periodDate, periodDate)
  )
  const [takenOver] = await db
    .update(recurringInvoiceRuns)
    .set({ claimedAt: new Date() })
    .where(
      and(
        samePeriod,
        isNull(recurringInvoiceRuns.invoiceId),
        lt(recurringInvoiceRuns.claimedAt, new Date(Date.now() - STALE_CLAIM_MS))
      )
    )
    .returning()
  if (takenOver) return { runId: takenOver.id }

  const [existing] = await db.select().from(recurringInvoiceRuns).where(samePeriod)
  return { done: existing?.invoiceId != null }
}

async function advance(item: Item) {
  const next = nextRunAfter(item.nextRunDate, item.frequency, item.anchorDay)
  await db
    .update(recurringInvoices)
    .set({
      nextRunDate: next,
      active: item.endDate && next > item.endDate ? false : item.active,
      lastError: null,
      updatedAt: new Date(),
    })
    .where(eq(recurringInvoices.id, item.id))
}

async function send(invoiceId: number, recipient: string | null): Promise<string | null> {
  const [invoice, company] = await Promise.all([getInvoice(invoiceId), getCompanyProfile()])
  if (!invoice) return "Factuur niet gevonden"
  const draft = buildInvoiceEmailDraft(invoice, company)
  const result = await sendInvoiceEmail(invoiceId, { ...draft, to: recipient?.trim() || draft.to })
  return result.success ? null : result.error
}

async function processItem(item: Item, today: string): Promise<RunResult> {
  // Einddatum gepasseerd (bijv. achteraf aangepast): niets meer factureren.
  if (item.endDate && item.nextRunDate > item.endDate) {
    await db.update(recurringInvoices).set({ active: false }).where(eq(recurringInvoices.id, item.id))
    return { id: item.id, status: "skipped" }
  }

  const claim = await claimPeriod(item)
  if (!("runId" in claim)) {
    if (claim.done) await advance(item)
    return { id: item.id, status: "skipped" }
  }

  const fill = (text: string) => fillPeriod(text, item.nextRunDate, item.frequency)
  const created = await createInvoice(
    { customerId: item.customerId, title: fill(item.title), status: "draft", invoiceDate: today },
    item.lines.map((l) => ({ ...l, description: fill(l.description) }))
  )
  if (!created.success || !created.data) {
    await db.delete(recurringInvoiceRuns).where(eq(recurringInvoiceRuns.id, claim.runId))
    throw new Error(created.error || "Kon factuur niet aanmaken")
  }
  const invoiceId = created.data.id

  // Eerst vastleggen en doorschuiven, dan pas mailen: liever een niet-verzonden
  // concept dan twee keer dezelfde factuur bij de klant.
  await db.update(recurringInvoiceRuns).set({ invoiceId }).where(eq(recurringInvoiceRuns.id, claim.runId))
  await advance(item)

  if (!item.autoSend) return { id: item.id, status: "draft", invoiceId }

  const error = await send(invoiceId, item.recipientEmail).catch((e: unknown) =>
    e instanceof Error ? e.message : "Onbekende fout"
  )
  if (!error) return { id: item.id, status: "sent", invoiceId }

  await db.update(recurringInvoiceRuns).set({ sendError: error }).where(eq(recurringInvoiceRuns.id, claim.runId))
  return { id: item.id, status: "send_failed", invoiceId, error }
}

/** Maakt voor elke vervallen reeks één factuur (maximaal één periode per aanroep). */
export async function processDueRecurringInvoices(today = todayInAmsterdam()): Promise<RunResult[]> {
  const due = await db
    .select()
    .from(recurringInvoices)
    .where(and(eq(recurringInvoices.active, true), lte(recurringInvoices.nextRunDate, today)))

  const results: RunResult[] = []
  for (const item of due) {
    try {
      results.push(await processItem(item, today))
    } catch (e) {
      const error = e instanceof Error ? e.message : "Onbekende fout"
      console.error(`Terugkerende factuur ${item.id} mislukt:`, e)
      await db.update(recurringInvoices).set({ lastError: error }).where(eq(recurringInvoices.id, item.id))
      results.push({ id: item.id, status: "failed", error })
    }
  }
  return results
}
