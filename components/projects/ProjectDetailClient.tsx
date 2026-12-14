"use client"

import { useState } from "react"
import Link from "next/link"
import { addProjectHour, addProjectHoursBulk, updateProjectHour, deleteProjectHour, addProjectCost, updateProjectCost, deleteProjectCost, addProjectRevenue, deleteProjectRevenue, addProjectEmployee, removeProjectEmployee } from "@/lib/actions/projects"
import { Card, CardHeader, CardBody } from "@/components/ui/Card"
import { Button } from "@/components/ui/Button"
import { Badge } from "@/components/ui/Badge"
import { formatCurrency, formatDate, formatNumber } from "@/lib/utils/formatters"
import { Trash2, Plus, UserPlus, Pencil, Check, X } from "lucide-react"
import { HoursScheduleGrid, type ScheduleEntry } from "@/components/projects/HoursScheduleGrid"
import type { Employee } from "@/lib/db/schema"

type ProjectFull = {
  id: number
  projectNumber: string
  name: string
  status: string | null
  startDate: string | null
  endDate: string | null
  budgetHours: string | null
  budgetCosts: string | null
  budgetRevenue: string | null
  notes: string | null
  description: string | null
  customer: { id: number; companyName: string } | null
  projectEmployees: Array<{
    id: number
    role: string | null
    budgetHours: string | null
    employee: { id: number; name: string; role: string | null; hourlyRate: string | null } | null
  }>
  hours: Array<{
    id: number
    date: string
    hours: string
    description: string | null
    invoiced: boolean | null
    employee: { id: number; name: string } | null
  }>
  costs: Array<{
    id: number
    date: string
    description: string
    amount: string
    category: string | null
    invoiced: boolean | null
  }>
  revenue: Array<{
    id: number
    date: string
    description: string
    amount: string
    type: string | null
  }>
}

interface Props {
  project: ProjectFull
  allEmployees: Employee[]
}

type Tab = "overzicht" | "uren" | "kosten" | "omzet" | "medewerkers"

export function ProjectDetailClient({ project, allEmployees }: Props) {
  const [tab, setTab] = useState<Tab>("overzicht")
  const [hours, setHours] = useState(project.hours)
  const [costs, setCosts] = useState(project.costs)
  const [revenue, setRevenue] = useState(project.revenue)
  const [projectEmployees, setProjectEmployees] = useState(project.projectEmployees)
  const [saving, setSaving] = useState(false)
  const [editingHourId, setEditingHourId] = useState<number | null>(null)
  const [editingCostId, setEditingCostId] = useState<number | null>(null)
  const [hourMode, setHourMode] = useState<"single" | "schedule">("single")

  const totalHours = hours.reduce((s, h) => s + parseFloat(h.hours), 0)
  const totalCosts = costs.reduce((s, c) => s + parseFloat(c.amount), 0)
  const totalRevenue = revenue.reduce((s, r) => s + parseFloat(r.amount), 0)
  const budgetHours = parseFloat(project.budgetHours || "0")
  const budgetCosts = parseFloat(project.budgetCosts || "0")
  const budgetRevenue = parseFloat(project.budgetRevenue || "0")

  const inputStyle = {
    background: "var(--bg)",
    border: "1px solid var(--border)",
    color: "var(--text)",
    borderRadius: "6px",
    padding: "6px 10px",
    fontSize: "13px",
    outline: "none",
  }

  const tabs: { key: Tab; label: string }[] = [
    { key: "overzicht", label: "Overzicht" },
    { key: "uren", label: `Uren (${formatNumber(totalHours)})` },
    { key: "kosten", label: `Kosten (${formatCurrency(totalCosts)})` },
    { key: "omzet", label: `Omzet (${formatCurrency(totalRevenue)})` },
    { key: "medewerkers", label: `Medewerkers (${projectEmployees.length})` },
  ]

  async function handleAddHour(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    setSaving(true)
    const fd = new FormData(form)
    const result = await addProjectHour({
      projectId: project.id,
      employeeId: fd.get("employeeId") ? parseInt(fd.get("employeeId") as string) : null,
      date: fd.get("date") as string,
      hours: fd.get("hours") as string,
      description: (fd.get("description") as string) || null,
    })
    if (result.success && result.data) {
      const emp = allEmployees.find((e) => e.id === result.data!.employeeId) || null
      setHours((prev) => [{ ...result.data!, employee: emp }, ...prev])
      form.reset()
    }
    setSaving(false)
  }

  async function handleSaveSchedule(entries: ScheduleEntry[]): Promise<boolean> {
    setSaving(true)
    const result = await addProjectHoursBulk(project.id, entries)
    setSaving(false)
    if (result.success && result.data) {
      const withEmp = result.data.map((h) => ({
        ...h,
        employee: allEmployees.find((e) => e.id === h.employeeId) || null,
      }))
      setHours((prev) => [...withEmp, ...prev].sort((a, b) => b.date.localeCompare(a.date)))
      return true
    }
    return false
  }

  async function handleDeleteHour(id: number) {
    await deleteProjectHour(id, project.id)
    setHours((prev) => prev.filter((h) => h.id !== id))
  }

  async function handleUpdateHour(id: number, e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSaving(true)
    const fd = new FormData(e.currentTarget)
    const result = await updateProjectHour(id, project.id, {
      employeeId: fd.get("employeeId") ? parseInt(fd.get("employeeId") as string) : null,
      date: fd.get("date") as string,
      hours: fd.get("hours") as string,
      description: (fd.get("description") as string) || null,
    })
    if (result.success && result.data) {
      const emp = allEmployees.find((e) => e.id === result.data!.employeeId) || null
      setHours((prev) => prev.map((h) => h.id === id ? { ...result.data!, employee: emp } : h))
      setEditingHourId(null)
    }
    setSaving(false)
  }

  async function handleAddCost(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    setSaving(true)
    const fd = new FormData(form)
    const result = await addProjectCost({
      projectId: project.id,
      description: fd.get("description") as string,
      amount: fd.get("amount") as string,
      category: (fd.get("category") as string) || null,
      date: fd.get("date") as string,
    })
    if (result.success && result.data) {
      setCosts((prev) => [result.data!, ...prev])
      form.reset()
    }
    setSaving(false)
  }

  async function handleDeleteCost(id: number) {
    await deleteProjectCost(id, project.id)
    setCosts((prev) => prev.filter((c) => c.id !== id))
  }

  async function handleUpdateCost(id: number, e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSaving(true)
    const fd = new FormData(e.currentTarget)
    const result = await updateProjectCost(id, project.id, {
      date: fd.get("date") as string,
      amount: fd.get("amount") as string,
      category: (fd.get("category") as string) || null,
      description: fd.get("description") as string,
    })
    if (result.success && result.data) {
      setCosts((prev) => prev.map((c) => c.id === id ? result.data! : c))
      setEditingCostId(null)
    }
    setSaving(false)
  }

  async function handleAddRevenue(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    setSaving(true)
    const fd = new FormData(form)
    const result = await addProjectRevenue({
      projectId: project.id,
      description: fd.get("description") as string,
      amount: fd.get("amount") as string,
      date: fd.get("date") as string,
      type: "actual",
    })
    if (result.success && result.data) {
      setRevenue((prev) => [result.data!, ...prev])
      form.reset()
    }
    setSaving(false)
  }

  async function handleDeleteRevenue(id: number) {
    await deleteProjectRevenue(id, project.id)
    setRevenue((prev) => prev.filter((r) => r.id !== id))
  }

  async function handleAddEmployee(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    setSaving(true)
    const fd = new FormData(form)
    const employeeId = parseInt(fd.get("employeeId") as string)
    const result = await addProjectEmployee({
      projectId: project.id,
      employeeId,
      role: (fd.get("role") as string) || null,
      budgetHours: (fd.get("budgetHours") as string) || "0",
    })
    if (result.success && result.data) {
      const emp = allEmployees.find((e) => e.id === employeeId) || null
      setProjectEmployees((prev) => [...prev, { ...result.data!, employee: emp }])
      form.reset()
    }
    setSaving(false)
  }

  async function handleRemoveEmployee(id: number) {
    await removeProjectEmployee(id, project.id)
    setProjectEmployees((prev) => prev.filter((pe) => pe.id !== id))
  }

  const today = new Date().toISOString().split("T")[0]
  const assignedEmployeeIds = new Set(projectEmployees.map((pe) => pe.employee?.id ?? -1))
  const availableEmployees = allEmployees.filter((e) => !assignedEmployeeIds.has(e.id))

  return (
    <div>
      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b" style={{ borderColor: "var(--border)" }}>
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className="px-4 py-2.5 text-sm font-medium transition-colors"
            style={{
              color: tab === t.key ? "var(--text)" : "var(--muted)",
              borderBottom: tab === t.key ? "2px solid var(--accent)" : "2px solid transparent",
              marginBottom: "-1px",
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Overzicht */}
      {tab === "overzicht" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { label: "Uren", actual: formatNumber(totalHours) + " u", budget: formatNumber(budgetHours) + " u", pct: budgetHours > 0 ? (totalHours / budgetHours) * 100 : 0 },
            { label: "Kosten", actual: formatCurrency(totalCosts), budget: formatCurrency(budgetCosts), pct: budgetCosts > 0 ? (totalCosts / budgetCosts) * 100 : 0 },
            { label: "Omzet", actual: formatCurrency(totalRevenue), budget: formatCurrency(budgetRevenue), pct: budgetRevenue > 0 ? (totalRevenue / budgetRevenue) * 100 : 0 },
          ].map((item) => (
            <Card key={item.label}>
              <CardBody>
                <p className="text-xs font-medium mb-2" style={{ color: "var(--muted)" }}>{item.label.toUpperCase()}</p>
                <p className="text-2xl font-bold" style={{ color: "var(--text)" }}>{item.actual}</p>
                <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>Begroot: {item.budget}</p>
                <div className="mt-3 h-1.5 rounded-full overflow-hidden" style={{ background: "var(--border)" }}>
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${Math.min(item.pct, 100)}%`,
                      background: item.pct > 100 ? "var(--danger)" : item.pct > 80 ? "var(--warning)" : "var(--success)",
                    }}
                  />
                </div>
                <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>{Math.round(item.pct)}% van budget</p>
              </CardBody>
            </Card>
          ))}

          {project.description && (
            <Card className="md:col-span-3">
              <CardBody>
                <p className="text-xs font-medium mb-1" style={{ color: "var(--muted)" }}>OMSCHRIJVING</p>
                <p className="text-sm" style={{ color: "var(--text)" }}>{project.description}</p>
              </CardBody>
            </Card>
          )}

          {project.notes && (
            <Card className="md:col-span-3">
              <CardBody>
                <p className="text-xs font-medium mb-1" style={{ color: "var(--muted)" }}>NOTITIES</p>
                <p className="text-sm" style={{ color: "var(--text)" }}>{project.notes}</p>
              </CardBody>
            </Card>
          )}
        </div>
      )}

      {/* Uren */}
      {tab === "uren" && (
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <p className="text-sm font-semibold" style={{ color: "var(--text)" }}>Uren registreren</p>
                <div className="flex rounded-lg overflow-hidden" style={{ border: "1px solid var(--border)" }}>
                  {([["single", "Losse regel"], ["schedule", "Weekschema"]] as const).map(([key, lbl]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setHourMode(key)}
                      className="px-3 py-1 text-xs font-medium"
                      style={{
                        background: hourMode === key ? "var(--accent)" : "var(--surface-2)",
                        color: hourMode === key ? "#fff" : "var(--muted)",
                      }}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>
            </CardHeader>
            <CardBody>
              {hourMode === "schedule" ? (
                <HoursScheduleGrid
                  employees={projectEmployees.flatMap((pe) => (pe.employee ? [{ id: pe.employee.id, name: pe.employee.name }] : []))}
                  saving={saving}
                  onSave={handleSaveSchedule}
                />
              ) : (
              <form onSubmit={handleAddHour} className="grid grid-cols-2 md:grid-cols-5 gap-3 items-end">
                <div className="space-y-1">
                  <label className="text-xs" style={{ color: "var(--muted)" }}>Datum</label>
                  <input name="date" type="date" required defaultValue={today} style={inputStyle} className="w-full" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs" style={{ color: "var(--muted)" }}>Medewerker</label>
                  <select name="employeeId" style={inputStyle} className="w-full">
                    <option value="">— Selecteer —</option>
                    {projectEmployees.map((pe) => pe.employee && (
                      <option key={pe.id} value={pe.employee.id}>{pe.employee.name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs" style={{ color: "var(--muted)" }}>Uren</label>
                  <input name="hours" type="number" step="0.25" min="0.25" required placeholder="0.00" style={inputStyle} className="w-full" />
                </div>
                <div className="space-y-1 md:col-span-1">
                  <label className="text-xs" style={{ color: "var(--muted)" }}>Omschrijving</label>
                  <input name="description" placeholder="Wat is er gedaan?" style={inputStyle} className="w-full" />
                </div>
                <Button type="submit" size="sm" disabled={saving}>
                  <Plus size={14} />Toevoegen
                </Button>
              </form>
              )}
            </CardBody>
          </Card>

          <Card>
            <div className="divide-y" style={{ borderColor: "var(--border)" }}>
              {hours.length === 0 ? (
                <p className="px-6 py-8 text-sm text-center" style={{ color: "var(--muted)" }}>Nog geen uren geregistreerd</p>
              ) : (
                hours.map((h) => (
                  <div key={h.id} className="px-6 py-3" style={{ borderColor: "var(--border)" }}>
                    {editingHourId === h.id ? (
                      <form onSubmit={(e) => handleUpdateHour(h.id, e)} className="grid grid-cols-2 md:grid-cols-5 gap-2 items-end">
                        <div className="space-y-1">
                          <label className="text-xs" style={{ color: "var(--muted)" }}>Datum</label>
                          <input name="date" type="date" required defaultValue={h.date} style={inputStyle} className="w-full" />
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs" style={{ color: "var(--muted)" }}>Medewerker</label>
                          <select name="employeeId" defaultValue={h.employee?.id ?? ""} style={inputStyle} className="w-full">
                            <option value="">— Selecteer —</option>
                            {projectEmployees.map((pe) => pe.employee && (
                              <option key={pe.id} value={pe.employee.id}>{pe.employee.name}</option>
                            ))}
                          </select>
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs" style={{ color: "var(--muted)" }}>Uren</label>
                          <input name="hours" type="number" step="0.25" min="0.25" required defaultValue={h.hours} style={inputStyle} className="w-full" />
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs" style={{ color: "var(--muted)" }}>Omschrijving</label>
                          <input name="description" defaultValue={h.description ?? ""} placeholder="Wat is er gedaan?" style={inputStyle} className="w-full" />
                        </div>
                        <div className="flex gap-2">
                          <button type="submit" disabled={saving} className="hover:text-green-400" style={{ color: "var(--success)" }}><Check size={14} /></button>
                          <button type="button" onClick={() => setEditingHourId(null)} style={{ color: "var(--muted)" }} className="hover:text-[var(--text)]"><X size={14} /></button>
                        </div>
                      </form>
                    ) : (
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-4 min-w-0">
                          <span className="text-xs font-mono shrink-0" style={{ color: "var(--muted)" }}>{formatDate(h.date)}</span>
                          <span className="text-sm font-semibold shrink-0" style={{ color: "var(--text)" }}>{formatNumber(h.hours)} u</span>
                          {h.employee && <span className="text-xs shrink-0" style={{ color: "var(--accent-text)" }}>{h.employee.name}</span>}
                          {h.description && <span className="text-xs truncate" style={{ color: "var(--muted)" }}>{h.description}</span>}
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <button onClick={() => setEditingHourId(h.id)} style={{ color: "var(--muted)" }} className="hover:text-blue-400"><Pencil size={14} /></button>
                          <button onClick={() => handleDeleteHour(h.id)} style={{ color: "var(--muted)" }} className="hover:text-red-400"><Trash2 size={14} /></button>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
            {hours.length > 0 && (
              <div className="px-6 py-3 flex justify-between" style={{ borderTop: "1px solid var(--border)" }}>
                <span className="text-sm" style={{ color: "var(--muted)" }}>Totaal</span>
                <span className="text-sm font-semibold" style={{ color: "var(--text)" }}>{formatNumber(totalHours)} uur ({budgetHours > 0 ? `${Math.round((totalHours / budgetHours) * 100)}% van ${formatNumber(budgetHours)} u budget` : "geen budget"})</span>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* Kosten */}
      {tab === "kosten" && (
        <div className="space-y-4">
          <Card>
            <CardHeader><p className="text-sm font-semibold" style={{ color: "var(--text)" }}>Kosten registreren</p></CardHeader>
            <CardBody>
              <form onSubmit={handleAddCost} className="grid grid-cols-2 md:grid-cols-5 gap-3 items-end">
                <div className="space-y-1">
                  <label className="text-xs" style={{ color: "var(--muted)" }}>Datum</label>
                  <input name="date" type="date" required defaultValue={today} style={inputStyle} className="w-full" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs" style={{ color: "var(--muted)" }}>Categorie</label>
                  <select name="category" style={inputStyle} className="w-full">
                    <option value="">— Categorie —</option>
                    <option value="materiaal">Materiaal</option>
                    <option value="reis">Reis &amp; verblijf</option>
                    <option value="extern">Extern personeel</option>
                    <option value="software">Software/licenties</option>
                    <option value="overig">Overig</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs" style={{ color: "var(--muted)" }}>Bedrag (€)</label>
                  <input name="amount" type="number" step="0.01" min="0" required placeholder="0.00" style={inputStyle} className="w-full" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs" style={{ color: "var(--muted)" }}>Omschrijving</label>
                  <input name="description" required placeholder="Omschrijving" style={inputStyle} className="w-full" />
                </div>
                <Button type="submit" size="sm" disabled={saving}>
                  <Plus size={14} />Toevoegen
                </Button>
              </form>
            </CardBody>
          </Card>

          <Card>
            <div className="divide-y" style={{ borderColor: "var(--border)" }}>
              {costs.length === 0 ? (
                <p className="px-6 py-8 text-sm text-center" style={{ color: "var(--muted)" }}>Nog geen kosten geregistreerd</p>
              ) : (
                costs.map((c) => (
                  <div key={c.id} className="px-6 py-3" style={{ borderColor: "var(--border)" }}>
                    {editingCostId === c.id ? (
                      <form onSubmit={(e) => handleUpdateCost(c.id, e)} className="grid grid-cols-2 md:grid-cols-5 gap-2 items-end">
                        <div className="space-y-1">
                          <label className="text-xs" style={{ color: "var(--muted)" }}>Datum</label>
                          <input name="date" type="date" required defaultValue={c.date} style={inputStyle} className="w-full" />
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs" style={{ color: "var(--muted)" }}>Categorie</label>
                          <select name="category" defaultValue={c.category ?? ""} style={inputStyle} className="w-full">
                            <option value="">— Categorie —</option>
                            <option value="materiaal">Materiaal</option>
                            <option value="reis">Reis &amp; verblijf</option>
                            <option value="extern">Extern personeel</option>
                            <option value="software">Software/licenties</option>
                            <option value="overig">Overig</option>
                          </select>
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs" style={{ color: "var(--muted)" }}>Bedrag (€)</label>
                          <input name="amount" type="number" step="0.01" min="0" required defaultValue={c.amount} style={inputStyle} className="w-full" />
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs" style={{ color: "var(--muted)" }}>Omschrijving</label>
                          <input name="description" required defaultValue={c.description} style={inputStyle} className="w-full" />
                        </div>
                        <div className="flex gap-2">
                          <button type="submit" disabled={saving} className="hover:text-green-400" style={{ color: "var(--success)" }}><Check size={14} /></button>
                          <button type="button" onClick={() => setEditingCostId(null)} style={{ color: "var(--muted)" }} className="hover:text-[var(--text)]"><X size={14} /></button>
                        </div>
                      </form>
                    ) : (
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-4 min-w-0">
                          <span className="text-xs font-mono shrink-0" style={{ color: "var(--muted)" }}>{formatDate(c.date)}</span>
                          <span className="text-sm font-semibold shrink-0" style={{ color: "var(--text)" }}>{formatCurrency(c.amount)}</span>
                          {c.category && <span className="text-xs px-2 py-0.5 rounded-full shrink-0" style={{ background: "var(--border)", color: "var(--muted)" }}>{c.category}</span>}
                          <span className="text-xs truncate" style={{ color: "var(--muted)" }}>{c.description}</span>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <button onClick={() => setEditingCostId(c.id)} style={{ color: "var(--muted)" }} className="hover:text-blue-400"><Pencil size={14} /></button>
                          <button onClick={() => handleDeleteCost(c.id)} style={{ color: "var(--muted)" }} className="hover:text-red-400"><Trash2 size={14} /></button>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
            {costs.length > 0 && (
              <div className="px-6 py-3 flex justify-between" style={{ borderTop: "1px solid var(--border)" }}>
                <span className="text-sm" style={{ color: "var(--muted)" }}>Totaal</span>
                <span className="text-sm font-semibold" style={{ color: "var(--text)" }}>{formatCurrency(totalCosts)} {budgetCosts > 0 ? `(${Math.round((totalCosts / budgetCosts) * 100)}% van ${formatCurrency(budgetCosts)} budget)` : ""}</span>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* Omzet */}
      {tab === "omzet" && (
        <div className="space-y-4">
          <Card>
            <CardHeader><p className="text-sm font-semibold" style={{ color: "var(--text)" }}>Omzet boeken</p></CardHeader>
            <CardBody>
              <form onSubmit={handleAddRevenue} className="grid grid-cols-2 md:grid-cols-4 gap-3 items-end">
                <div className="space-y-1">
                  <label className="text-xs" style={{ color: "var(--muted)" }}>Datum</label>
                  <input name="date" type="date" required defaultValue={today} style={inputStyle} className="w-full" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs" style={{ color: "var(--muted)" }}>Bedrag (€)</label>
                  <input name="amount" type="number" step="0.01" min="0" required placeholder="0.00" style={inputStyle} className="w-full" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs" style={{ color: "var(--muted)" }}>Omschrijving</label>
                  <input name="description" required placeholder="Omschrijving" style={inputStyle} className="w-full" />
                </div>
                <Button type="submit" size="sm" disabled={saving}>
                  <Plus size={14} />Toevoegen
                </Button>
              </form>
            </CardBody>
          </Card>

          <Card>
            <div className="divide-y" style={{ borderColor: "var(--border)" }}>
              {revenue.length === 0 ? (
                <p className="px-6 py-8 text-sm text-center" style={{ color: "var(--muted)" }}>Nog geen omzet geboekt</p>
              ) : (
                revenue.map((r) => (
                  <div key={r.id} className="px-6 py-3 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4 min-w-0">
                      <span className="text-xs font-mono shrink-0" style={{ color: "var(--muted)" }}>{formatDate(r.date)}</span>
                      <span className="text-sm font-semibold shrink-0" style={{ color: "var(--text)" }}>{formatCurrency(r.amount)}</span>
                      <span className="text-xs truncate" style={{ color: "var(--muted)" }}>{r.description}</span>
                    </div>
                    <button onClick={() => handleDeleteRevenue(r.id)} style={{ color: "var(--muted)" }} className="hover:text-red-400 shrink-0">
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))
              )}
            </div>
            {revenue.length > 0 && (
              <div className="px-6 py-3 space-y-1" style={{ borderTop: "1px solid var(--border)" }}>
                <div className="flex justify-between">
                  <span className="text-sm" style={{ color: "var(--muted)" }}>Totaal omzet</span>
                  <span className="text-sm font-semibold" style={{ color: "var(--success)" }}>{formatCurrency(totalRevenue)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm" style={{ color: "var(--muted)" }}>Begrote omzet</span>
                  <span className="text-sm" style={{ color: "var(--muted)" }}>{formatCurrency(budgetRevenue)}</span>
                </div>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* Medewerkers */}
      {tab === "medewerkers" && (
        <div className="space-y-4">
          {availableEmployees.length > 0 && (
            <Card>
              <CardHeader><p className="text-sm font-semibold" style={{ color: "var(--text)" }}>Medewerker toevoegen</p></CardHeader>
              <CardBody>
                <form onSubmit={handleAddEmployee} className="grid grid-cols-2 md:grid-cols-4 gap-3 items-end">
                  <div className="space-y-1">
                    <label className="text-xs" style={{ color: "var(--muted)" }}>Medewerker</label>
                    <select name="employeeId" required style={inputStyle} className="w-full">
                      <option value="">— Selecteer —</option>
                      {availableEmployees.map((e) => (
                        <option key={e.id} value={e.id}>{e.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs" style={{ color: "var(--muted)" }}>Rol op project</label>
                    <input name="role" placeholder="Bijv. Lead developer" style={inputStyle} className="w-full" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs" style={{ color: "var(--muted)" }}>Budget uren</label>
                    <input name="budgetHours" type="number" step="0.5" min="0" defaultValue="0" placeholder="0" style={inputStyle} className="w-full" />
                  </div>
                  <Button type="submit" size="sm" disabled={saving}>
                    <UserPlus size={14} />Toevoegen
                  </Button>
                </form>
              </CardBody>
            </Card>
          )}

          <Card>
            <div className="divide-y" style={{ borderColor: "var(--border)" }}>
              {projectEmployees.length === 0 ? (
                <p className="px-6 py-8 text-sm text-center" style={{ color: "var(--muted)" }}>Nog geen medewerkers toegewezen</p>
              ) : (
                projectEmployees.map((pe) => (
                  <div key={pe.id} className="px-6 py-4 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium" style={{ color: "var(--text)" }}>{pe.employee?.name || "Onbekend"}</p>
                      <p className="text-xs mt-0.5" style={{ color: "var(--muted)" }}>
                        {pe.employee?.role || ""}
                        {pe.role ? ` · ${pe.role}` : ""}
                        {parseFloat(pe.budgetHours || "0") > 0 ? ` · ${formatNumber(pe.budgetHours)} u budget` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Link href={`/employees/${pe.employee?.id}/edit`}>
                        <span className="text-xs" style={{ color: "var(--accent-text)" }}>Bewerken</span>
                      </Link>
                      <button onClick={() => handleRemoveEmployee(pe.id)} style={{ color: "var(--muted)" }} className="hover:text-red-400">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
