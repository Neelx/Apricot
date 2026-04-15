import { getSession } from "@/lib/session"
import { redirect } from "next/navigation"
import { db } from "@/lib/db"

export default async function AdminPharmacyPage() {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') redirect('/');

  // Fetch real data from the database
  const vitalEntries = await db.vitalEntry.findMany({
    where: {
      medicationToOrder: { 
        notIn: ["", "none", "None", "NONE"] 
      },
      NOT: {
        medicationToOrder: null
      }
    },
    include: {
      patient: true,
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  const meds = vitalEntries.map((entry) => ({
    id: entry.id,
    patient: entry.patient.fullName,
    medication: entry.medicationToOrder,
    time: new Date(entry.createdAt).toLocaleTimeString(),
    status: entry.medicationStatus || "Pending",
  }));

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800">Pharmacy Records</h1>
          <p className="text-slate-500 mt-1">Oversight of medications logged and administered by nursing staff.</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 bg-slate-50 uppercase border-b border-slate-200">
              <tr>
                <th scope="col" className="px-6 py-3">Status</th>
                <th scope="col" className="px-6 py-3">Patient</th>
                <th scope="col" className="px-6 py-3">Medication</th>
                <th scope="col" className="px-6 py-3">Time Ordered</th>
              </tr>
            </thead>
            <tbody>
              {meds.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-4 text-center text-slate-500">No pharmacy orders found.</td>
                </tr>
              )}
              {meds.map((med, i) => (
                <tr key={med.id || i} className={`border-b transition ${med.status === 'Completed' ? 'bg-slate-50' : 'bg-white hover:bg-slate-50'}`}>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-xs font-medium inline-flex items-center gap-1.5 ${med.status === 'Completed' ? 'bg-teal-100 text-teal-800' : 'bg-amber-100 text-amber-800'}`}>
                      {med.status === 'Completed' && (
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                      {med.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-medium text-slate-900 whitespace-nowrap">{med.patient}</td>
                  <td className="px-6 py-4">{med.medication}</td>
                  <td className="px-6 py-4 text-slate-500">{med.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
