import { PrismaClient } from '@prisma/client'
const db = new PrismaClient()

async function main() {
  const staff = await db.user.findFirst({ where: { role: 'NURSE' } })
  if (staff) {
    try {
      await db.user.delete({ where: { id: staff.id } })
      console.log('Staff deleted successfully')
    } catch(e) {
      console.error('Error deleting staff:', e)
    }
  }
}
main()
