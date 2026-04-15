import { getSession } from "@/lib/session"
import { redirect } from "next/navigation"

export default async function RosterPage() {
  const session = await getSession();
  if (!session || session.role !== 'NURSE') redirect('/');

  // Placeholder data
  const roster = [
    { name: "Sarah Jenkins", role: "Charge Nurse", shift: "07:00 AM - 07:00 PM" },
    { name: "John Doe", role: "Registered Nurse", shift: "07:00 AM - 07:00 PM" },
    { name: "Dr. Alex Murphy", role: "Attending", shift: "09:00 AM - 05:00 PM" },
  ];

  return (
    <div className="p-4 sm:p-6 pb-24 md:pb-6 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800">Staff Roster</h1>
          <p className="text-slate-500 mt-1">Who is on duty with you today.</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="divide-y divide-slate-100">
          {roster.map((staff, i) => (
            <div key={i} className="p-4 sm:p-6 flex items-center gap-4 hover:bg-slate-50 transition">
              <div className="w-12 h-12 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold shrink-0">
                {staff.name.charAt(0)}
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-slate-800">{staff.name}</h3>
                <p className="text-sm text-slate-500">{staff.role}</p>
              </div>
              <div className="text-sm border border-slate-200 bg-slate-50 px-3 py-1.5 rounded-lg whitespace-nowrap">
                {staff.shift}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
