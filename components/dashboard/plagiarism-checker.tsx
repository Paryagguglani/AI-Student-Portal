"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2, ShieldCheck } from "lucide-react"
import { useRouter } from "next/navigation"

interface Result {
  similarityScore: number
  matchedPhrases: string[]
  sourceWordCount: number
  referenceWordCount: number
}

export function PlagiarismChecker() {
  const router = useRouter()
  const [label, setLabel] = useState("")
  const [source, setSource] = useState("")
  const [reference, setReference] = useState("")
  const [isChecking, setIsChecking] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<Result | null>(null)

  const handleCheck = async () => {
    setError(null)
    if (source.trim().length < 10 || reference.trim().length < 10) {
      setError("Both texts must be at least 10 characters")
      return
    }
    setIsChecking(true)
    try {
      const res = await fetch("/api/plagiarism", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source,
          reference,
          sourceLabel: label.trim() || "Ad-hoc check",
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to run check")
      setResult({
        similarityScore: data.similarityScore,
        matchedPhrases: data.matchedPhrases,
        sourceWordCount: data.sourceWordCount,
        referenceWordCount: data.referenceWordCount,
      })
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to run check")
    } finally {
      setIsChecking(false)
    }
  }

  const pct = result ? Math.round(result.similarityScore * 100) : 0

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-border bg-card p-6">
        <div className="mb-4 space-y-2">
          <Label htmlFor="label">Check label (optional)</Label>
          <Input
            id="label"
            placeholder="e.g. Essay draft vs textbook chapter 4"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="source">Your text</Label>
            <Textarea
              id="source"
              rows={12}
              placeholder="Paste your essay or assignment..."
              value={source}
              onChange={(e) => setSource(e.target.value)}
              className="resize-none"
            />
            <div className="text-xs text-muted-foreground">
              {source.trim().split(/\s+/).filter(Boolean).length} words
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="reference">Reference text</Label>
            <Textarea
              id="reference"
              rows={12}
              placeholder="Paste the text to compare against..."
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              className="resize-none"
            />
            <div className="text-xs text-muted-foreground">
              {reference.trim().split(/\s+/).filter(Boolean).length} words
            </div>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-md border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
            {error}
          </div>
        )}

        <div className="mt-4 flex justify-end">
          <Button onClick={handleCheck} disabled={isChecking}>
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
      </div>

      {result && (
        <div className="rounded-xl border border-primary/30 bg-primary/5 p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-xs font-medium uppercase tracking-wider text-primary">Result</div>
              <div className="mt-1 font-serif text-5xl font-medium text-foreground">{pct}%</div>
              <div className="mt-1 text-sm text-muted-foreground">
                cosine similarity · {result.matchedPhrases.length} matched phrase
                {result.matchedPhrases.length === 1 ? "" : "s"}
              </div>
            </div>
            <div className="text-right text-xs text-muted-foreground">
              <div>{result.sourceWordCount} source words</div>
              <div>{result.referenceWordCount} reference words</div>
            </div>
          </div>

          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className={`h-full transition-all ${
                pct >= 60 ? "bg-destructive" : pct >= 30 ? "bg-amber-500" : "bg-primary"
              }`}
              style={{ width: `${Math.max(4, pct)}%` }}
            />
          </div>

          {result.matchedPhrases.length > 0 && (
            <div className="mt-5">
              <div className="mb-2 text-xs font-medium text-muted-foreground">Matched 5-gram phrases</div>
              <div className="flex flex-wrap gap-1.5">
                {result.matchedPhrases.map((p, i) => (
                  <span
                    key={i}
                    className="inline-block rounded border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-xs text-amber-700"
                  >
                    {p}
                  </span>
                ))}
              </div>
            </div>
          )}

          <p className="mt-5 text-xs text-muted-foreground">
            Scores under 30% are typically normal background similarity. Scores above 60% strongly suggest
            significant text overlap.
          </p>
        </div>
      )}
    </div>
  )
}
