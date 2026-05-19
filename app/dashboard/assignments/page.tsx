import { cookies } from "next/headers"
import { createClient } from "@/lib/supabase/server"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Plus, Sparkles, FileText, ArrowUpRight } from "lucide-react"
import { formatDistanceToNow } from "@/lib/format"

export default async function AssignmentsPage() {
  const supabase = createClient(cookies())

  const { data: assignments } = await supabase
    .from("assignments")
    .select("*")
    .order("created_at", { ascending: false })

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-medium tracking-tight">Assignments</h1>
          <p className="mt-1 text-muted-foreground">
            {assignments?.length ?? 0} assignment{assignments?.length === 1 ? "" : "s"} in your library
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/assignments/new">
            <Plus className="mr-2 h-4 w-4" />
            New assignment
          </Link>
        </Button>
      </div>

      {assignments && assignments.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {assignments.map((a) => (
            <Link
              key={a.id}
              href={`/dashboard/assignments/${a.id}`}
              className="group rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
            >
              <div className="mb-3 flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-medium">{a.title}</h3>
                  {a.subject && (
                    <div className="mt-0.5 text-xs text-muted-foreground">{a.subject}</div>
                  )}
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" />
              </div>

              {a.summary ? (
                <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{a.summary}</p>
              ) : (
                <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground/70">
                  {a.content.slice(0, 160)}...
                </p>
              )}

              <div className="mt-4 flex items-center gap-3 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <FileText className="h-3.5 w-3.5" />
                  {a.word_count} words
                </span>
                {a.summary && (
                  <span className="inline-flex items-center gap-1 text-primary">
                    <Sparkles className="h-3.5 w-3.5" />
                    Summarized
                  </span>
                )}
                <span className="ml-auto">{formatDistanceToNow(a.created_at)}</span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-border bg-card/30 p-12 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <FileText className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-medium">No assignments yet</h3>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
            Create your first assignment and let Scholar AI summarize it in seconds.
          </p>
          <Button asChild className="mt-6">
            <Link href="/dashboard/assignments/new">
              <Plus className="mr-2 h-4 w-4" />
              New assignment
            </Link>
          </Button>
        </div>
      )}
    </div>
  )
}
