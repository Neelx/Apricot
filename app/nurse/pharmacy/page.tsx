import { getSession } from "@/lib/session"
import { redirect } from "next/navigation"
import { db } from "@/lib/db"
import { StatusCheckbox } from "./StatusCheckbox"

export default async function PharmacyPage() {
  const session = await getSession();
  if (!session || session.role !== 'NURSE') redirect('/');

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
    <div className="p-4 sm:p-6 pb-24 md:pb-6 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800">Pharmacy Orders</h1>
          <p className="text-slate-500 mt-1">Pending and administered medications for today.</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 bg-slate-50 uppercase border-b border-slate-200">
              <tr>
                <th scope="col" className="px-6 py-3">Done</th>
                <th scope="col" className="px-6 py-3">Patient</th>
                <th scope="col" className="px-6 py-3">Medication</th>
                <th scope="col" className="px-6 py-3">Time</th>
                <th scope="col" className="px-6 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {meds.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-4 text-center text-slate-500">No pharmacy orders found.</td>
                </tr>
              )}
              {meds.map((med, i) => (
                <tr key={med.id || i} className={`border-b transition ${med.status === 'Completed' ? 'bg-slate-50 opacity-75' : 'bg-white hover:bg-slate-50'}`}>
                  <td className="px-6 py-4">
                    <StatusCheckbox medId={med.id} status={med.status} />
                  </td>
                  <td className="px-6 py-4 font-medium text-slate-900 whitespace-nowrap">{med.patient}</td>
                  <td className="px-6 py-4">{med.medication}</td>
                  <td className="px-6 py-4">{med.time}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${med.status === 'Completed' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                      {med.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
