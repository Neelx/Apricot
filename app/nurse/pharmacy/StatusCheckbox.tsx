'use client'

import { useTransition } from "react"
import { toggleMedicationStatus } from "./actions"

export function StatusCheckbox({ medId, status }: { medId: string, status: string }) {
  const [isPending, startTransition] = useTransition()

  return (
    <form action={() => {
      startTransition(() => {
        toggleMedicationStatus(medId, status)
      })
    }}>
      <button 
        type="submit"
        disabled={isPending}
        className={`w-6 h-6 rounded border flex items-center justify-center transition-colors ${status === 'Completed' ? 'bg-teal-500 border-teal-500 text-white' : 'bg-white border-slate-300'}`}
      >
        {status === 'Completed' && (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
          </svg>
        )}
      </button>
    </form>
  )
}
