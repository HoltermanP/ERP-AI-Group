import { notFound } from "next/navigation"
import Link from "next/link"
import { getProject } from "@/lib/actions/projects"
import { getCustomers } from "@/lib/actions/customers"
import { Card, CardHeader, CardBody } from "@/components/ui/Card"
import { Button } from "@/components/ui/Button"
import { ProjectForm } from "@/components/projects/ProjectForm"
import { ArrowLeft } from "lucide-react"

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function EditProjectPage({ params }: PageProps) {
  const { id } = await params
  const [project, customers] = await Promise.all([
    getProject(parseInt(id)),
    getCustomers(),
  ])

  if (!project) notFound()

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center gap-3">
        <Link href={`/projects/${project.id}`}>
          <Button variant="secondary" size="sm"><ArrowLeft size={14} />Terug</Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "var(--text)" }}>{project.name}</h1>
          <p className="mt-0.5 text-sm" style={{ color: "var(--muted)" }}>Project bewerken</p>
        </div>
      </div>
      <Card>
        <CardHeader>
          <h2 className="font-semibold text-sm" style={{ color: "var(--text)" }}>Projectgegevens</h2>
        </CardHeader>
        <CardBody>
          <ProjectForm project={project} customers={customers} />
        </CardBody>
      </Card>
    </div>
  )
}
