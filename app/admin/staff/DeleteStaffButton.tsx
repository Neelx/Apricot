'use client'

import { useTransition } from "react"
import { deleteStaff } from "@/app/admin/actions"

export function DeleteStaffButton({ id }: { id: string }) {
  const [isPending, startTransition] = useTransition()

  return (
    <button
      disabled={isPending}
      onClick={() => {
        if (confirm("Are you sure you want to remove this staff member?")) {
          startTransition(async () => {
            try {
              await deleteStaff(id)
            } catch(e: any) {
              alert("Error: " + (e.message || "Failed to remove staff"))
            }
          })
        }
      }}
      className="text-red-500 hover:text-red-700 font-medium text-sm transition disabled:opacity-50"
    >
      {isPending ? 'Removing...' : 'Remove'}
    </button>
  )
}
