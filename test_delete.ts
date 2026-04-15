import { PrismaClient } from '@prisma/client'
const db = new PrismaClient()

async function main() {
  const patient = await db.patient.findFirst()
  if (patient) {
    try {
      await db.patient.delete({ where: { id: patient.id } })
      console.log('Patient deleted successfully')
    } catch(e) {
      console.error('Error deleting patient:', e)
    }
  }
}
main()
