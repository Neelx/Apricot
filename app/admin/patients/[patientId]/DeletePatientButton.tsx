'use client'

import { useTransition } from "react"
import { deletePatient } from "@/app/admin/actions"

export function DeletePatientButton({ id }: { id: string }) {
  const [isPending, startTransition] = useTransition()

  return (
    <button
      disabled={isPending}
      onClick={() => {
        if (confirm("Are you sure you want to permanently delete this patient? This cannot be undone.")) {
          startTransition(async () => {
            await deletePatient(id).catch(e => {
              if (e.message && e.message.includes('NEXT_REDIRECT')) throw e;
              alert("Error: " + e.message)
            })
          })
        }
      }}
      className="px-4 py-2 bg-red-600 outline-none text-white font-medium rounded-lg hover:bg-red-700 transition disabled:opacity-50"
    >
      {isPending ? 'Deleting...' : 'Delete Patient'}
    </button>
  )
}
