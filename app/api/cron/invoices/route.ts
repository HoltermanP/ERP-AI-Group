import { NextResponse } from "next/server"
import { processDueRecurringInvoices } from "@/lib/recurring/process"

export const runtime = "nodejs"
export const maxDuration = 60

export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET
  if (!cronSecret || request.headers.get("authorization") !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const results = await processDueRecurringInvoices()
    const ok = !results.some((r) => r.status === "failed" || r.status === "send_failed")
    return NextResponse.json({ ok, processed: results.length, results }, { status: ok ? 200 : 500 })
  } catch (error) {
    console.error("Cron terugkerende facturen fout:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
