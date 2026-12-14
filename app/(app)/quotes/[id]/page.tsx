import { notFound } from "next/navigation"
import Link from "next/link"
import { getQuote } from "@/lib/actions/quotes"
import { getCompanyProfile } from "@/lib/actions/company"
import { buildQuoteEmailDraft } from "@/lib/email/templates"
import { isSmtpConfigured } from "@/lib/email/mailer"
import { SendEmailModal } from "@/components/email/SendEmailModal"
import { Card, CardHeader, CardBody } from "@/components/ui/Card"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { formatCurrency, formatDate } from "@/lib/utils/formatters"
import { Pencil, FileDown } from "lucide-react"
import { QuoteStatusActions } from "@/components/quotes/QuoteStatusActions"
import { PDFDownloadButton } from "@/components/pdf/PDFDownloadButton"
import { Table, Thead, Tbody, Th, Tr, Td } from "@/components/ui/Table"

export const dynamic = "force-dynamic"

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function QuoteDetailPage({ params }: PageProps) {
  const { id } = await params
  const quote = await getQuote(parseInt(id))
  if (!quote) notFound()

  const company = await getCompanyProfile()
  const emailDraft = buildQuoteEmailDraft(quote, company)
  const smtpConfigured = isSmtpConfigured()

  return (
    <div className="max-w-4xl space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold font-mono" style={{ color: "var(--text)" }}>
              {quote.quoteNumber}
            </h1>
            <Badge status={quote.status || "draft"} />
          </div>
          <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>{quote.title}</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <SendEmailModal
            kind="quote"
            documentId={quote.id}
            attachmentName={`${quote.quoteNumber}.pdf`}
            defaultTo={emailDraft.to}
            defaultSubject={emailDraft.subject}
            defaultBody={emailDraft.body}
            smtpConfigured={smtpConfigured}
          />
          <PDFDownloadButton href={`/api/pdf/quote/${quote.id}`} label="PDF" />
          <Link href={`/quotes/${quote.id}/edit`}>
            <Button variant="secondary" size="sm">
              <Pencil size={14} />
              Bewerken
            </Button>
          </Link>
          <QuoteStatusActions quote={quote} />
        </div>
      </div>

      {/* Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <h2 className="font-semibold text-sm" style={{ color: "var(--text)" }}>Klantgegevens</h2>
          </CardHeader>
          <CardBody className="space-y-1 text-sm">
            <p className="font-semibold" style={{ color: "var(--text)" }}>{quote.customer?.companyName}</p>
            {quote.customer?.contactName && (
              <p style={{ color: "var(--muted)" }}>{quote.customer.contactName}</p>
            )}
            {quote.customer?.address && <p style={{ color: "var(--muted)" }}>{quote.customer.address}</p>}
            {(quote.customer?.postalCode || quote.customer?.city) && (
              <p style={{ color: "var(--muted)" }}>
                {quote.customer.postalCode} {quote.customer.city}
              </p>
            )}
            {quote.customer?.email && <p style={{ color: "var(--accent-text)" }}>{quote.customer.email}</p>}
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="font-semibold text-sm" style={{ color: "var(--text)" }}>Offerte details</h2>
          </CardHeader>
          <CardBody className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span style={{ color: "var(--muted)" }}>Offertedatum</span>
              <span style={{ color: "var(--text)" }}>{formatDate(quote.createdAt)}</span>
            </div>
            {quote.validUntil && (
              <div className="flex justify-between">
                <span style={{ color: "var(--muted)" }}>Geldig tot</span>
                <span style={{ color: "var(--text)" }}>{formatDate(quote.validUntil)}</span>
              </div>
            )}
            {quote.pdfUrl && (
              <div className="flex justify-between items-center">
                <span style={{ color: "var(--muted)" }}>PDF</span>
                <a href={quote.pdfUrl} target="_blank" rel="noopener" style={{ color: "var(--accent-text)" }}>
                  <FileDown size={14} className="inline mr-1" />
                  Downloaden
                </a>
              </div>
            )}
          </CardBody>
        </Card>
      </div>

      {/* Lines */}
      <Card>
        <CardHeader>
          <h2 className="font-semibold text-sm" style={{ color: "var(--text)" }}>Offerteregels</h2>
        </CardHeader>
        <CardBody className="!px-0 !pb-0">
          <Table>
            <Thead>
              <Tr>
                <Th>Omschrijving</Th>
                <Th>Aantal</Th>
                <Th>Eenheid</Th>
                <Th>Stukprijs</Th>
                <Th>BTW%</Th>
                <Th className="text-right">Totaal</Th>
              </Tr>
            </Thead>
            <Tbody>
              {quote.lines?.map((line) => (
                <Tr key={line.id}>
                  <Td>{line.description}</Td>
                  <Td>{line.quantity}</Td>
                  <Td>{line.unit}</Td>
                  <Td className="font-mono">{formatCurrency(line.unitPrice)}</Td>
                  <Td>{line.btwPercentage}%</Td>
                  <Td className="text-right font-mono font-semibold" style={{ color: "var(--accent-text)" }}>
                    {formatCurrency(line.lineTotal)}
                  </Td>
                </Tr>
              ))}
            </Tbody>
          </Table>

          {/* Totals */}
          <div className="px-6 py-4 flex justify-end">
            <div className="w-64 space-y-2 text-sm">
              <div className="flex justify-between">
                <span style={{ color: "var(--muted)" }}>Subtotaal</span>
                <span className="font-mono" style={{ color: "var(--text)" }}>{formatCurrency(quote.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: "var(--muted)" }}>BTW ({quote.btwPercentage}%)</span>
                <span className="font-mono" style={{ color: "var(--text)" }}>{formatCurrency(quote.btwAmount)}</span>
              </div>
              <div
                className="flex justify-between text-base font-bold pt-2"
                style={{ borderTop: "1px solid var(--border)" }}
              >
                <span style={{ color: "var(--text)" }}>Totaal</span>
                <span className="font-mono" style={{ color: "var(--accent-text)" }}>{formatCurrency(quote.total)}</span>
              </div>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Notes */}
      {(quote.notes || quote.terms) && (
        <Card>
          <CardBody className="space-y-3 text-sm">
            {quote.notes && (
              <div>
                <p className="font-semibold mb-1" style={{ color: "var(--muted)" }}>Notities</p>
                <p style={{ color: "var(--text)" }}>{quote.notes}</p>
              </div>
            )}
            {quote.terms && (
              <div>
                <p className="font-semibold mb-1" style={{ color: "var(--muted)" }}>Betalingsvoorwaarden</p>
                <p style={{ color: "var(--text)" }}>{quote.terms}</p>
              </div>
            )}
          </CardBody>
        </Card>
      )}
    </div>
  )
}
