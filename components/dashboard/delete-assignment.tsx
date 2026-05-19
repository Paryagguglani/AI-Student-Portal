"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"
import { Trash2, Loader2 } from "lucide-react"

export function DeleteAssignmentButton({ assignmentId }: { assignmentId: string }) {
  const [isDeleting, setIsDeleting] = useState(false)
  const router = useRouter()

  const handleDelete = async () => {
    if (!confirm("Delete this assignment? This cannot be undone.")) return
    setIsDeleting(true)
    const supabase = createClient()
    const { error } = await supabase.from("assignments").delete().eq("id", assignmentId)
    if (error) {
      alert(error.message)
      setIsDeleting(false)
      return
    }
    router.push("/dashboard/assignments")
    router.refresh()
  }

  return (
    <Button variant="outline" size="sm" onClick={handleDelete} disabled={isDeleting}>
      {isDeleting ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <>
          <Trash2 className="mr-2 h-4 w-4" />
          Delete
        </>
      )}
    </Button>
  )
}
