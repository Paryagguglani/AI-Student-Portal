import { cookies } from "next/headers"
import { createClient } from "@/lib/supabase/server"
import { formatDistanceToNow } from "@/lib/format"
import { PlagiarismChecker } from "@/components/dashboard/plagiarism-checker"
import { ShieldCheck } from "lucide-react"

export default async function PlagiarismPage() {
  const supabase = createClient(cookies())
  const { data: checks } = await supabase
    .from("plagiarism_checks")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(20)

  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-medium tracking-tight">Plagiarism checker</h1>
        <p className="mt-1 text-muted-foreground">
          Compare any two pieces of text using TF-IDF and cosine similarity.
        </p>
      </div>

      <PlagiarismChecker />

      <section className="mt-12">
        <h2 className="mb-4 text-sm font-medium uppercase tracking-wider text-muted-foreground">
          Check history
        </h2>
        {checks && checks.length > 0 ? (
          <div className="space-y-3">
            {checks.map((c) => {
              const score = Number(c.similarity_score)
              const pct = Math.round(score * 100)
              const phrases = Array.isArray(c.matched_phrases) ? (c.matched_phrases as string[]) : []
              return (
                <div key={c.id} className="rounded-xl border border-border bg-card p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium">
                        {c.source_label || "Untitled check"}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {formatDistanceToNow(c.created_at)} · {phrases.length} matched phrases
                      </div>
                    </div>
                    <SimilarityBadge pct={pct} />
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border bg-card/30 p-10 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h3 className="font-medium">No checks yet</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Run your first plagiarism check using the form above.
            </p>
          </div>
        )}
      </section>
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
