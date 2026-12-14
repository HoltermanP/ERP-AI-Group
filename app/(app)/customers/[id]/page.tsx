import { notFound } from "next/navigation"
import Link from "next/link"
import { getCustomer } from "@/lib/actions/customers"
import { getProjectsByCustomer } from "@/lib/actions/projects"
import { Card, CardHeader, CardBody } from "@/components/ui/Card"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { ContactLogItem } from "@/components/customers/ContactLogItem"
import { ContactForm } from "@/components/customers/ContactForm"
import { formatCurrency, formatDate } from "@/lib/utils/formatters"
import { Pencil, Mail, Phone, MapPin, Building2, Plus } from "lucide-react"

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function CustomerDetailPage({ params }: PageProps) {
  const { id } = await params
  const [customer, projects] = await Promise.all([
    getCustomer(parseInt(id)),
    getProjectsByCustomer(parseInt(id)),
  ])

  if (!customer) notFound()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold" style={{ color: "var(--text)" }}>
              {customer.companyName}
            </h1>
            <Badge status={customer.leadStatus || "prospect"} />
          </div>
          {customer.contactName && (
            <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>
              Contactpersoon: {customer.contactName}
            </p>
          )}
        </div>
        <Link href={`/customers/${customer.id}/edit`}>
          <Button variant="secondary" size="sm">
            <Pencil size={14} />
            Bewerken
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Info */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <h2 className="font-semibold text-sm" style={{ color: "var(--text)" }}>Leadgegevens</h2>
            </CardHeader>
            <CardBody className="space-y-3">
              {customer.contactRole && (
                <div className="text-sm" style={{ color: "var(--muted)" }}>
                  Rol/functie: <span style={{ color: "var(--text)" }}>{customer.contactRole}</span>
                </div>
              )}
              {customer.sector && (
                <div className="text-sm" style={{ color: "var(--muted)" }}>
                  Sector: <span style={{ color: "var(--text)" }}>{customer.sector}</span>
                </div>
              )}
              {customer.aiOpportunity && (
                <div className="text-sm" style={{ color: "var(--muted)" }}>
                  AI-opportuniteit: <span style={{ color: "var(--text)" }}>{customer.aiOpportunity}</span>
                </div>
              )}
              {customer.leadSource && (
                <div className="text-sm" style={{ color: "var(--muted)" }}>
                  Bron: <span style={{ color: "var(--text)" }}>{customer.leadSource}</span>
                </div>
              )}
              {customer.companySize && (
                <div className="text-sm" style={{ color: "var(--muted)" }}>
                  Bedrijfsgrootte: <span style={{ color: "var(--text)" }}>{customer.companySize}</span>
                </div>
              )}
              {customer.budgetIndicator && (
                <div className="text-sm" style={{ color: "var(--muted)" }}>
                  Budget indicator: <span style={{ color: "var(--text)" }}>{customer.budgetIndicator}</span>
                </div>
              )}
              {customer.timing && (
                <div className="text-sm" style={{ color: "var(--muted)" }}>
                  Timing: <span style={{ color: "var(--text)" }}>{customer.timing}</span>
                </div>
              )}
              {customer.competitorCheck && (
                <div className="text-sm" style={{ color: "var(--muted)" }}>
                  Competitor check: <span style={{ color: "var(--text)" }}>{customer.competitorCheck}</span>
                </div>
              )}
              <div className="text-sm" style={{ color: "var(--muted)" }}>
                Datum toegevoegd: <span style={{ color: "var(--text)" }}>{formatDate(customer.createdAt)}</span>
              </div>
              {customer.email && (
                <div className="flex items-center gap-2 text-sm">
                  <Mail size={14} style={{ color: "var(--muted)" }} />
                  <a href={`mailto:${customer.email}`} style={{ color: "var(--accent-text)" }}>
                    {customer.email}
                  </a>
                </div>
              )}
              {customer.phone && (
                <div className="flex items-center gap-2 text-sm">
                  <Phone size={14} style={{ color: "var(--muted)" }} />
                  <span style={{ color: "var(--text)" }}>{customer.phone}</span>
                </div>
              )}
              {(customer.address || customer.city) && (
                <div className="flex items-start gap-2 text-sm">
                  <MapPin size={14} style={{ color: "var(--muted)", marginTop: "2px" }} />
                  <div style={{ color: "var(--text)" }}>
                    {customer.address && <div>{customer.address}</div>}
                    {(customer.postalCode || customer.city) && (
                      <div>
                        {customer.postalCode} {customer.city}
                      </div>
                    )}
                    {customer.country && <div>{customer.country}</div>}
                  </div>
                </div>
              )}
              {(customer.kvk || customer.btw) && (
                <div className="flex items-start gap-2 text-sm">
                  <Building2 size={14} style={{ color: "var(--muted)", marginTop: "2px" }} />
                  <div style={{ color: "var(--muted)" }}>
                    {customer.kvk && <div>KvK: {customer.kvk}</div>}
                    {customer.btw && <div>BTW: {customer.btw}</div>}
                  </div>
                </div>
              )}
            </CardBody>
          </Card>

          {/* Projects */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-sm" style={{ color: "var(--text)" }}>
                  Projecten ({projects.length})
                </h2>
                <Link href={`/projects/new?customerId=${customer.id}`}>
                  <button className="flex items-center gap-1 text-xs" style={{ color: "var(--accent-text)" }}>
                    <Plus size={12} />Nieuw
                  </button>
                </Link>
              </div>
            </CardHeader>
            <CardBody className="!px-0 !py-0">
              {!projects.length ? (
                <p className="px-6 py-4 text-sm" style={{ color: "var(--muted)" }}>Geen projecten</p>
              ) : (
                <div className="divide-y" style={{ borderColor: "var(--border)" }}>
                  {projects.map((p) => (
                    <Link key={p.id} href={`/projects/${p.id}`}>
                      <div className="px-6 py-3 hover:bg-[var(--surface-2)] transition-colors">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-mono" style={{ color: "var(--accent-text)" }}>{p.projectNumber}</span>
                          <Badge status={p.status || "concept"} />
                        </div>
                        <p className="text-sm font-medium mt-0.5" style={{ color: "var(--text)" }}>{p.name}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>

          {/* Quotes */}
          <Card>
            <CardHeader>
              <h2 className="font-semibold text-sm" style={{ color: "var(--text)" }}>
                Offertes ({customer.quotes?.length || 0})
              </h2>
            </CardHeader>
            <CardBody className="!px-0 !py-0">
              {!customer.quotes?.length ? (
                <p className="px-6 py-4 text-sm" style={{ color: "var(--muted)" }}>Geen offertes</p>
              ) : (
                <div className="divide-y" style={{ borderColor: "var(--border)" }}>
                  {customer.quotes.map((q) => (
                    <Link key={q.id} href={`/quotes/${q.id}`}>
                      <div className="px-6 py-3 hover:bg-[var(--surface-2)] transition-colors">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium" style={{ color: "var(--accent-text)" }}>
                            {q.quoteNumber}
                          </span>
                          <Badge status={q.status || "draft"} />
                        </div>
                        <div className="flex justify-between mt-1">
                          <span className="text-xs truncate" style={{ color: "var(--muted)" }}>{q.title}</span>
                          <span className="text-xs font-mono" style={{ color: "var(--text)" }}>
                            {formatCurrency(q.total)}
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>

          {/* Invoices */}
          <Card>
            <CardHeader>
              <h2 className="font-semibold text-sm" style={{ color: "var(--text)" }}>
                Facturen ({customer.invoices?.length || 0})
              </h2>
            </CardHeader>
            <CardBody className="!px-0 !py-0">
              {!customer.invoices?.length ? (
                <p className="px-6 py-4 text-sm" style={{ color: "var(--muted)" }}>Geen facturen</p>
              ) : (
                <div className="divide-y" style={{ borderColor: "var(--border)" }}>
                  {customer.invoices.map((inv) => (
                    <Link key={inv.id} href={`/invoices/${inv.id}`}>
                      <div className="px-6 py-3 hover:bg-[var(--surface-2)] transition-colors">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium" style={{ color: "var(--accent-text)" }}>
                            {inv.invoiceNumber}
                          </span>
                          <Badge status={inv.status || "draft"} />
                        </div>
                        <div className="flex justify-between mt-1">
                          <span className="text-xs" style={{ color: "var(--muted)" }}>
                            {formatDate(inv.invoiceDate)}
                          </span>
                          <span className="text-xs font-mono" style={{ color: "var(--text)" }}>
                            {formatCurrency(inv.total)}
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>
        </div>

        {/* Right: Contact Log */}
        <div className="lg:col-span-2 space-y-4">
          {/* Add contact form */}
          <Card>
            <CardHeader>
              <h2 className="font-semibold text-sm" style={{ color: "var(--text)" }}>Contactmoment toevoegen</h2>
            </CardHeader>
            <CardBody>
              <ContactForm customerId={customer.id} />
            </CardBody>
          </Card>

          {/* Contact history */}
          <div>
            <h2 className="font-semibold text-sm mb-3" style={{ color: "var(--text)" }}>
              Contacthistorie ({customer.contacts?.length || 0})
            </h2>
            {!customer.contacts?.length ? (
              <div
                className="text-center py-8 rounded-xl"
                style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
              >
                <p className="text-sm" style={{ color: "var(--muted)" }}>Nog geen contactmomenten</p>
              </div>
            ) : (
              <div className="space-y-3">
                {customer.contacts.map((contact) => (
                  <ContactLogItem key={contact.id} contact={contact} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
