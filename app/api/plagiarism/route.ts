import { createClient } from "@/lib/supabase/server"
import { analyzePlagiarism } from "@/lib/plagiarism"
import { cookies } from "next/headers"
import { NextResponse } from "next/server"

export async function POST(req: Request) {
  const supabase = createClient(cookies())
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  let body: {
    source?: string
    reference?: string
    assignmentId?: string | null
    sourceLabel?: string
  }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }

  const { source, reference, assignmentId, sourceLabel } = body

  if (!source || !reference || source.trim().length < 10 || reference.trim().length < 10) {
    return NextResponse.json({ error: "Both texts must be at least 10 characters" }, { status: 400 })
  }

  const result = analyzePlagiarism(source, reference)

  const { data, error } = await supabase
    .from("plagiarism_checks")
    .insert({
      user_id: user.id,
      assignment_id: assignmentId || null,
      source_label: sourceLabel || "Untitled check",
      similarity_score: result.similarityScore,
      matched_phrases: result.matchedPhrases,
    })
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({
    id: data.id,
    similarityScore: result.similarityScore,
    matchedPhrases: result.matchedPhrases,
    sourceWordCount: result.sourceWordCount,
    referenceWordCount: result.referenceWordCount,
  })
}
