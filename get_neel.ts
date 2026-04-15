import { PrismaClient } from '@prisma/client'
const db = new PrismaClient()

async function main() {
  const users = await db.user.findMany({ where: { role: 'PATIENT' }, include: { patientProfile: true } })
  console.log(JSON.stringify(users, null, 2))
}
main()
