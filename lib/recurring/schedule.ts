/** Datumlogica voor terugkerende facturen. Datums zijn altijd "JJJJ-MM-DD". */

const STEP_MONTHS: Record<string, number> = { monthly: 1, quarterly: 3, yearly: 12 }

export const FREQUENCY_LABELS: Record<string, string> = {
  monthly: "Maandelijks",
  quarterly: "Per kwartaal",
  yearly: "Jaarlijks",
}

export function todayInAmsterdam(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Amsterdam" }).format(now)
}

/** Volgende datum; dag 31 wordt in kortere maanden de laatste dag van de maand. */
export function nextRunAfter(current: string, frequency: string, anchorDay: number): string {
  const step = STEP_MONTHS[frequency]
  if (!step) throw new Error(`Onbekende frequentie: ${frequency}`)
  const [year, month] = current.split("-").map(Number)
  const index = month - 1 + step
  const lastDay = new Date(Date.UTC(year, index + 1, 0)).getUTCDate()
  return new Date(Date.UTC(year, index, Math.min(anchorDay, lastDay))).toISOString().slice(0, 10)
}

/** Vult {{periode}} in: "januari 2027", "Q1 2027" of "2027". */
export function fillPeriod(text: string, periodDate: string, frequency: string): string {
  const [year, month] = periodDate.split("-").map(Number)
  let label = String(year)
  if (frequency === "quarterly") label = `Q${Math.ceil(month / 3)} ${year}`
  if (frequency === "monthly") {
    label = new Intl.DateTimeFormat("nl-NL", { month: "long", year: "numeric", timeZone: "UTC" }).format(
      new Date(Date.UTC(year, month - 1, 1))
    )
  }
  return text.replace(/\{\{\s*periode\s*\}\}/gi, label)
}
