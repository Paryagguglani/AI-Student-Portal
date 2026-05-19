"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { createClient } from "@/lib/supabase/client"
import { ArrowLeft, Loader2, Sparkles } from "lucide-react"

export default function NewAssignmentPage() {
  const [title, setTitle] = useState("")
  const [subject, setSubject] = useState("")
  const [content, setContent] = useState("")
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const wordCount = content.trim().split(/\s+/).filter(Boolean).length

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (content.trim().length < 20) {
      setError("Assignment content must be at least 20 characters")
      return
    }

    setIsSaving(true)

    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        router.push("/auth/login")
        return
      }

      const { data: inserted, error: insertError } = await supabase
        .from("assignments")
        .insert({
          user_id: user.id,
          title: title.trim(),
          subject: subject.trim() || null,
          content: content.trim(),
          word_count: wordCount,
          status: "draft",
        })
        .select()
        .single()

      if (insertError) throw insertError

      router.push(`/dashboard/assignments/${inserted.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save assignment")
      setIsSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      <Link
        href="/dashboard/assignments"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to assignments
      </Link>

      <div className="mb-8">
        <h1 className="text-3xl font-medium tracking-tight">New assignment</h1>
        <p className="mt-1 text-muted-foreground">
          Paste your assignment text. You can generate an AI summary after saving.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="rounded-xl border border-border bg-card p-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                required
                placeholder="e.g. Photosynthesis essay"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="subject">Subject (optional)</Label>
              <Input
                id="subject"
                placeholder="e.g. Biology"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>
          </div>

          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="content">Assignment content</Label>
              <span className="text-xs text-muted-foreground">{wordCount} words</span>
            </div>
            <Textarea
              id="content"
              required
              placeholder="Paste your assignment text here..."
              rows={16}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="resize-none font-sans leading-relaxed"
            />
          </div>
        </div>

        {error && (
          <div className="rounded-md border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
            {error}
          </div>
        )}

        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            <Sparkles className="mr-1 inline h-3 w-3 text-primary" />
            AI summarization is available after saving
          </p>
          <div className="flex gap-2">
            <Button type="button" variant="outline" asChild>
              <Link href="/dashboard/assignments">Cancel</Link>
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save assignment"
              )}
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}
