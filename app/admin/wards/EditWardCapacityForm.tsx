'use client'

import { useState, useTransition } from "react"
import { updateWardCapacity } from "@/app/admin/actions"

export function EditWardCapacityForm({ wardId, initialCapacity }: { wardId: string, initialCapacity: number }) {
  const [capacity, setCapacity] = useState(initialCapacity)
  const [isPending, startTransition] = useTransition()

  return (
    <form
      className="flex items-center gap-2 mt-4"
      action={() => {
        startTransition(() => {
          updateWardCapacity(wardId, capacity)
        })
      }}
    >
      <label className="text-sm font-medium text-slate-700">Beds:</label>
      <input 
        type="number" 
        min="0"
        value={capacity}
        onChange={(e) => setCapacity(parseInt(e.target.value) || 0)}
        className="w-20 px-2 py-1 border border-slate-300 rounded text-sm outline-none focus:border-slate-500"
      />
      <button
        disabled={isPending || capacity === initialCapacity}
        type="submit"
        className="px-3 py-1 bg-slate-800 text-white text-xs font-medium rounded hover:bg-slate-900 transition disabled:opacity-50"
      >
        {isPending ? '...' : 'Save'}
      </button>
    </form>
  )
}
