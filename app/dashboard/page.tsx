import { cookies } from "next/headers"
import { createClient } from "@/lib/supabase/server"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { FileText, Sparkles, ShieldCheck, Plus, ArrowUpRight } from "lucide-react"
import { formatDistanceToNow } from "@/lib/format"

export default async function DashboardOverview() {
  const supabase = createClient(cookies())

  const { data: assignments } = await supabase
    .from("assignments")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(5)

  const { data: plagiarismChecks } = await supabase
    .from("plagiarism_checks")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(5)

  const { count: assignmentCount } = await supabase
    .from("assignments")
    .select("*", { count: "exact", head: true })

  const { count: summaryCount } = await supabase
    .from("assignments")
    .select("*", { count: "exact", head: true })
    .not("summary", "is", null)

  const { count: checkCount } = await supabase
    .from("plagiarism_checks")
    .select("*", { count: "exact", head: true })

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-medium tracking-tight">Overview</h1>
          <p className="mt-1 text-muted-foreground">Your academic workspace at a glance</p>
        </div>
        <Button asChild>
          <Link href="/dashboard/assignments/new">
            <Plus className="mr-2 h-4 w-4" />
            New assignment
          </Link>
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          icon={<FileText className="h-5 w-5" />}
          label="Total assignments"
          value={assignmentCount ?? 0}
        />
        <StatCard
          icon={<Sparkles className="h-5 w-5" />}
          label="AI summaries"
          value={summaryCount ?? 0}
        />
        <StatCard
          icon={<ShieldCheck className="h-5 w-5" />}
          label="Plagiarism checks"
          value={checkCount ?? 0}
        />
      </div>

      {/* Recent assignments */}
      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-medium">Recent assignments</h2>
            <Link
              href="/dashboard/assignments"
              className="text-sm text-primary hover:underline"
            >
              View all
            </Link>
          </div>

          <div className="rounded-xl border border-border bg-card">
            {assignments && assignments.length > 0 ? (
              <ul className="divide-y divide-border">
                {assignments.map((a) => (
                  <li key={a.id}>
                    <Link
                      href={`/dashboard/assignments/${a.id}`}
                      className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-muted/40"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-medium">{a.title}</div>
                        <div className="mt-0.5 text-xs text-muted-foreground">
                          {a.subject ? `${a.subject} · ` : ""}
                          {a.word_count} words · {formatDistanceToNow(a.created_at)}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        {a.summary && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-primary">
                            <Sparkles className="h-3 w-3" />
                            Summarized
                          </span>
                        )}
                        <ArrowUpRight className="h-4 w-4" />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                title="No assignments yet"
                description="Create your first assignment to get started with AI summarization."
                actionHref="/dashboard/assignments/new"
                actionLabel="New assignment"
              />
            )}
          </div>
        </section>

        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-medium">Recent plagiarism checks</h2>
            <Link href="/dashboard/plagiarism" className="text-sm text-primary hover:underline">
              View all
            </Link>
          </div>
          <div className="rounded-xl border border-border bg-card">
            {plagiarismChecks && plagiarismChecks.length > 0 ? (
              <ul className="divide-y divide-border">
                {plagiarismChecks.map((c) => {
                  const score = Number(c.similarity_score)
                  const pct = Math.round(score * 100)
                  return (
                    <li key={c.id} className="px-5 py-4">
                      <div className="flex items-center justify-between gap-4">
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-medium">
                            {c.source_label || "Untitled check"}
                          </div>
                          <div className="mt-0.5 text-xs text-muted-foreground">
                            {formatDistanceToNow(c.created_at)}
                          </div>
                        </div>
                        <SimilarityBadge pct={pct} />
                      </div>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <EmptyState
                title="No checks yet"
                description="Run a plagiarism check on any assignment to see its similarity score."
                actionHref="/dashboard/plagiarism"
                actionLabel="Run a check"
              />
            )}
          </div>
        </section>
      </div>
    </div>
  )
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: number
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
        {icon}
      </div>
      <div className="text-3xl font-medium">{value}</div>
      <div className="mt-1 text-sm text-muted-foreground">{label}</div>
    </div>
  )
}

function EmptyState({
  title,
  description,
  actionHref,
  actionLabel,
}: {
  title: string
  description: string
  actionHref: string
  actionLabel: string
}) {
  return (
    <div className="px-5 py-10 text-center">
      <div className="font-medium">{title}</div>
      <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>
      <Button asChild variant="outline" size="sm" className="mt-4 bg-transparent">
        <Link href={actionHref}>{actionLabel}</Link>
      </Button>
    </div>
  )
}

function SimilarityBadge({ pct }: { pct: number }) {
  const color =
    pct >= 60
      ? "bg-destructive/10 text-destructive"
      : pct >= 30
        ? "bg-amber-500/10 text-amber-700"
        : "bg-primary/10 text-primary"
  return (
    <span className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-xs font-medium ${color}`}>
      {pct}% similar
    </span>
  )
}
