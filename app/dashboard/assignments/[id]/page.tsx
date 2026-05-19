import { cookies } from "next/headers"
import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, FileText } from "lucide-react"
import { formatDistanceToNow } from "@/lib/format"
import { AssignmentActions } from "@/components/dashboard/assignment-actions"
import { DeleteAssignmentButton } from "@/components/dashboard/delete-assignment"

export default async function AssignmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = createClient(cookies())

  const { data: assignment, error } = await supabase.from("assignments").select("*").eq("id", id).single()

  if (error || !assignment) {
    notFound()
  }

  const { data: checks } = await supabase
    .from("plagiarism_checks")
    .select("*")
    .eq("assignment_id", id)
    .order("created_at", { ascending: false })

  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      <Link
        href="/dashboard/assignments"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to assignments
      </Link>

      <div className="mb-8 flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-medium tracking-tight">{assignment.title}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            {assignment.subject && (
              <>
                <span>{assignment.subject}</span>
                <span className="text-border">·</span>
              </>
            )}
            <span className="inline-flex items-center gap-1">
              <FileText className="h-3.5 w-3.5" />
              {assignment.word_count} words
            </span>
            <span className="text-border">·</span>
            <span>Created {formatDistanceToNow(assignment.created_at)}</span>
          </div>
        </div>
        <DeleteAssignmentButton assignmentId={assignment.id} />
      </div>

      <AssignmentActions
        assignmentId={assignment.id}
        content={assignment.content}
        initialSummary={assignment.summary}
        initialChecks={checks ?? []}
      />

      <section className="mt-8">
        <h2 className="mb-3 text-sm font-medium uppercase tracking-wider text-muted-foreground">
          Full assignment
        </h2>
        <div className="rounded-xl border border-border bg-card p-6">
          <div className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
            {assignment.content}
          </div>
        </div>
      </section>
    </div>
  )
}
