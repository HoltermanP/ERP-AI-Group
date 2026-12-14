import { getCustomers } from "@/lib/actions/customers"
import { Card, CardHeader, CardBody } from "@/components/ui/Card"
import { ProjectForm } from "@/components/projects/ProjectForm"

interface PageProps {
  searchParams: Promise<{ customerId?: string }>
}

export default async function NewProjectPage({ searchParams }: PageProps) {
  const [{ customerId }, customers] = await Promise.all([
    searchParams,
    getCustomers(),
  ])
  const preselectedCustomerId = customerId ? parseInt(customerId) : undefined

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: "var(--text)" }}>Nieuw project</h1>
        <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>Maak een nieuw project aan</p>
      </div>
      <Card>
        <CardHeader>
          <h2 className="font-semibold text-sm" style={{ color: "var(--text)" }}>Projectgegevens</h2>
        </CardHeader>
        <CardBody>
          <ProjectForm customers={customers} preselectedCustomerId={preselectedCustomerId} />
        </CardBody>
      </Card>
    </div>
  )
}
