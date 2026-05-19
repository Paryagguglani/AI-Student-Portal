import { createClient } from "@/lib/supabase/server"
import { cookies } from "next/headers"
import { generateText } from "ai"
import { NextResponse } from "next/server"

export async function POST(req: Request) {
  const supabase = createClient(cookies())
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  let body: { assignmentId?: string; content?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }

  const { assignmentId, content } = body

  if (!assignmentId || !content || content.trim().length < 20) {
    return NextResponse.json({ error: "Missing assignment or content too short" }, { status: 400 })
  }

  // Verify the assignment belongs to the authenticated user (RLS will also enforce)
  const { data: assignment, error: fetchError } = await supabase
    .from("assignments")
    .select("id")
    .eq("id", assignmentId)
    .single()

  if (fetchError || !assignment) {
    return NextResponse.json({ error: "Assignment not found" }, { status: 404 })
  }

  try {
    const { text } = await generateText({
      model: "openai/gpt-5-mini",
      system:
        "You are an academic summarization assistant. Produce concise, neutral summaries of student assignments. Preserve key concepts, definitions, and conclusions. Use clear, direct prose.",
      prompt: `Summarize the following student assignment in 3-5 sentences. Focus on the main ideas, arguments, and conclusions. Do not add information that is not present in the text.\n\nAssignment:\n${content}`,
    })

    const summary = text.trim()

    const { error: updateError } = await supabase
      .from("assignments")
      .update({ summary, status: "summarized", updated_at: new Date().toISOString() })
      .eq("id", assignmentId)

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 })
    }

    return NextResponse.json({ summary })
  } catch (err) {
    const message = err instanceof Error ? err.message : "Summarization failed"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
