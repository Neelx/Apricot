'use server'

import { db } from "@/lib/db"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

export async function deletePatient(patientId: string) {
  // Free any portal users reliant on this patient profile
  await db.user.deleteMany({ where: { patientProfileId: patientId } })
  
  await db.patient.delete({ where: { id: patientId } })
  
  revalidatePath('/admin/patients')
  redirect('/admin/patients')
}

export async function deleteStaff(staffId: string) {
  await db.user.delete({ where: { id: staffId } })
  revalidatePath('/admin/staff')
}

export async function updateWardCapacity(wardId: string, newCapacity: number) {
  await db.ward.update({
    where: { id: wardId },
    data: { capacity: newCapacity }
  })
  revalidatePath('/admin/wards')
}
