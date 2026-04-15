'use server'

import { db } from "@/lib/db"
import { revalidatePath } from "next/cache"

export async function toggleMedicationStatus(id: string, currentStatus: string) {
  await db.vitalEntry.update({
    where: { id },
    data: {
      medicationStatus: currentStatus === "Pending" ? "Completed" : "Pending",
    },
  })
  revalidatePath('/nurse/pharmacy')
  revalidatePath('/admin/patients')
}
