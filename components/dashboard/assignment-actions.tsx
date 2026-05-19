"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Sparkles, Loader2, ShieldCheck, RefreshCw } from "lucide-react"
import { formatDistanceToNow } from "@/lib/format"

type PlagiarismCheck = {
  id: string
  similarity_score: number | string
  matched_phrases: unknown
  source_label: string | null
  created_at: string
}

export function AssignmentActions({
  assignmentId,
  content,
  initialSummary,
  initialChecks,
}: {
  assignmentId: string
  content: string
  initialSummary: string | null
  initialChecks: PlagiarismCheck[]
}) {
  const [summary, setSummary] = useState<string | null>(initialSummary)
  const [isSummarizing, setIsSummarizing] = useState(false)
  const [summaryError, setSummaryError] = useState<string | null>(null)

  const [reference, setReference] = useState("")
  const [isChecking, setIsChecking] = useState(false)
  const [checkError, setCheckError] = useState<string | null>(null)
  const [checks, setChecks] = useState<PlagiarismCheck[]>(initialChecks)

  const handleSummarize = async () => {
    setIsSummarizing(true)
    setSummaryError(null)
    try {
      const res = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assignmentId, content }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to summarize")
      setSummary(data.summary)
    } catch (err) {
      setSummaryError(err instanceof Error ? err.message : "Failed to summarize")
    } finally {
      setIsSummarizing(false)
    }
  }

  const handleCheckPlagiarism = async () => {
    if (reference.trim().length < 10) {
      setCheckError("Reference text must be at least 10 characters")
      return
    }
    setIsChecking(true)
    setCheckError(null)
    try {
      const res = await fetch("/api/plagiarism", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: content,
          reference,
          assignmentId,
          sourceLabel: "Assignment vs reference",
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to check")

      // Prepend the new check
      setChecks([
        {
          id: data.id,
          similarity_score: data.similarityScore,
          matched_phrases: data.matchedPhrases,
          source_label: "Assignment vs reference",
          created_at: new Date().toISOString(),
        },
        ...checks,
      ])
      setReference("")
    } catch (err) {
      setCheckError(err instanceof Error ? err.message : "Failed to check plagiarism")
    } finally {
      setIsChecking(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Summary section */}
      <section className="rounded-xl border border-border bg-card p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Sparkles className="h-4 w-4" />
            </div>
            <h2 className="font-medium">AI Summary</h2>
          </div>
          <Button
            size="sm"
            variant={summary ? "outline" : "default"}
            onClick={handleSummarize}
            disabled={isSummarizing}
          >
            {isSummarizing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : summary ? (
              <>
                <RefreshCw className="mr-2 h-4 w-4" />
                Regenerate
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                Generate summary
              </>
            )}
          </Button>
        </div>

        {summary ? (
          <p className="text-sm leading-relaxed text-foreground/90">{summary}</p>
        ) : (
          <p className="text-sm text-muted-foreground">
            Generate a concise AI summary of your assignment to quickly review the key points.
          </p>
        )}

        {summaryError && (
          <div className="mt-3 rounded-md border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
            {summaryError}
          </div>
        )}
      </section>

      {/* Plagiarism section */}
      <section className="rounded-xl border border-border bg-card p-6">
        <div className="mb-4 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <h2 className="font-medium">Plagiarism check</h2>
        </div>

        <p className="mb-3 text-sm text-muted-foreground">
          Paste reference text (e.g. from a textbook or another student&apos;s work) to compute a TF-IDF cosine
          similarity score against this assignment.
        </p>

        <Textarea
          placeholder="Paste reference text here..."
          value={reference}
          onChange={(e) => setReference(e.target.value)}
          rows={6}
          className="resize-none"
        />

        <div className="mt-3 flex justify-end">
          <Button onClick={handleCheckPlagiarism} disabled={isChecking || reference.trim().length < 10}>
            {isChecking ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <ShieldCheck className="mr-2 h-4 w-4" />
                Run check
              </>
            )}
          </Button>
        </div>

        {checkError && (
          <div className="mt-3 rounded-md border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
            {checkError}
          </div>
        )}

        {checks.length > 0 && (
          <div className="mt-6 space-y-3">
            <h3 className="text-sm font-medium">Past checks</h3>
            {checks.map((check) => {
              const score = Number(check.similarity_score)
              const pct = Math.round(score * 100)
              const phrases = Array.isArray(check.matched_phrases)
                ? (check.matched_phrases as string[])
                : []
              return (
                <div key={check.id} className="rounded-lg border border-border bg-background p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-medium">{check.source_label || "Check"}</div>
                      <div className="text-xs text-muted-foreground">
                        {formatDistanceToNow(check.created_at)}
                      </div>
                    </div>
                    <SimilarityBadge pct={pct} />
                  </div>
                  <SimilarityBar pct={pct} />
                  {phrases.length > 0 && (
                    <div className="mt-3">
                      <div className="mb-1.5 text-xs font-medium text-muted-foreground">
                        Matched phrases ({phrases.length})
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {phrases.map((p, i) => (
                          <span
                            key={i}
                            className="inline-block rounded border border-amber-500/30 bg-amber-500/5 px-2 py-0.5 text-xs text-amber-700"
                          >
                            {p}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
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

function SimilarityBar({ pct }: { pct: number }) {
  const color =
    pct >= 60 ? "bg-destructive" : pct >= 30 ? "bg-amber-500" : "bg-primary"
  return (
    <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-muted">
      <div className={`h-full transition-all ${color}`} style={{ width: `${Math.max(4, pct)}%` }} />
    </div>
  )
}
