"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/Button"
import { Modal } from "@/components/ui/Modal"
import { Input, Textarea } from "@/components/ui/Input"
import { sendQuoteEmail, sendInvoiceEmail } from "@/lib/actions/email"
import { INVOICE_EMAIL_CC } from "@/lib/email/templates"
import { Mail, Paperclip, CheckCircle } from "lucide-react"

interface SendEmailModalProps {
  kind: "quote" | "invoice"
  documentId: number
  attachmentName: string
  defaultTo: string
  defaultSubject: string
  defaultBody: string
  smtpConfigured: boolean
}

export function SendEmailModal({
  kind,
  documentId,
  attachmentName,
  defaultTo,
  defaultSubject,
  defaultBody,
  smtpConfigured,
}: SendEmailModalProps) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  const [to, setTo] = useState(defaultTo)
  const [subject, setSubject] = useState(defaultSubject)
  const [body, setBody] = useState(defaultBody)

  const docLabel = kind === "quote" ? "offerte" : "factuur"

  async function handleSend() {
    setLoading(true)
    setError(null)
    const action = kind === "quote" ? sendQuoteEmail : sendInvoiceEmail
    const result = await action(documentId, { to, subject, body })
    setLoading(false)
    if (result.success) {
      setSent(true)
      router.refresh()
    } else {
      setError(result.error)
    }
  }

  function handleClose() {
    if (loading) return
    setOpen(false)
    setSent(false)
    setError(null)
  }

  return (
    <>
      <Button variant="cta" size="sm" onClick={() => setOpen(true)}>
        <Mail size={14} />
        E-mail versturen
      </Button>

      <Modal
        isOpen={open}
        onClose={handleClose}
        title={`${docLabel === "offerte" ? "Offerte" : "Factuur"} per e-mail versturen`}
        size="lg"
      >
        {sent ? (
          <div className="space-y-4 py-4 text-center">
            <CheckCircle size={40} className="mx-auto" style={{ color: "var(--success)" }} />
            <p className="text-sm" style={{ color: "var(--text)" }}>
              De {docLabel} is verzonden naar <span style={{ color: "var(--accent-text)" }}>{to}</span>.
            </p>
            <Button variant="secondary" size="sm" onClick={handleClose}>
              Sluiten
            </Button>
          </div>
        ) : (
          <div className="space-y-4 text-sm">
            {!smtpConfigured && (
              <div
                className="px-4 py-3 rounded-lg text-sm"
                style={{ background: "var(--warning-soft)", color: "var(--warning)", border: "1px solid color-mix(in srgb, var(--warning) 20%, transparent)" }}
              >
                SMTP is nog niet geconfigureerd. Vul SMTP_HOST, SMTP_USER en SMTP_PASS in bij de
                environment-variabelen (.env.local) om te kunnen verzenden via de mailserver van
                ai-group.nl.
              </div>
            )}

            <Input
              label="Aan"
              type="text"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              placeholder="klant@bedrijf.nl"
              hint="Meerdere adressen scheiden met een komma."
            />
            {kind === "invoice" && (
              <p className="text-xs" style={{ color: "var(--muted)" }}>
                CC: {INVOICE_EMAIL_CC} (wordt altijd meegestuurd)
              </p>
            )}
            <Input
              label="Onderwerp"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
            <Textarea
              label="Bericht"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={10}
              style={{ minHeight: "220px" }}
              hint="Uw handtekening en logo worden automatisch toegevoegd (beheer via Instellingen)."
            />

            <div
              className="flex items-center gap-2 px-3 py-2 rounded-lg"
              style={{ background: "var(--surface-2)", border: "1px solid var(--border)", color: "var(--muted)" }}
            >
              <Paperclip size={14} />
              <span className="font-mono text-xs">{attachmentName}</span>
              <span className="text-xs">wordt als PDF-bijlage meegestuurd</span>
            </div>

            {error && (
              <p className="text-sm" style={{ color: "var(--danger)" }}>
                {error}
              </p>
            )}

            <div className="flex gap-2 pt-2">
              <Button variant="cta" size="sm" onClick={handleSend} loading={loading} disabled={!smtpConfigured}>
                <Mail size={14} />
                Versturen
              </Button>
              <Button variant="secondary" size="sm" onClick={handleClose} disabled={loading}>
                Annuleren
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}
