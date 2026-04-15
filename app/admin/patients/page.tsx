import { db } from "@/lib/db";
import { format } from "date-fns";
import Link from "next/link";

export default async function AdminPatients() {
  const patients = await db.patient.findMany({
    include: { ward: true, assignments: { include: { nurse: true }, where: { active: true } } },
    orderBy: { admissionDate: "desc" }
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Patient Care Overview</h2>
          <p className="text-slate-500 mt-1">Total Admissions: <strong className="text-slate-800">{patients.length}</strong></p>
        </div>
        <Link href="/admin/wards/new?tab=intake" className="bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition">
          + New Admission
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-200">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-sm font-semibold text-slate-600">
              <th className="p-4 uppercase">MRN</th>
              <th className="p-4 uppercase">Patient Name</th>
              <th className="p-4 uppercase">Ward & Bed</th>
              <th className="p-4 uppercase">Diagnosis</th>
              <th className="p-4 uppercase">Admission Date</th>
              <th className="p-4 uppercase">Primary Nurse</th>
              <th className="p-4 uppercase text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {patients.map(p => (
              <tr key={p.id} className="hover:bg-slate-50 transition">
                <td className="p-4 font-mono text-xs text-slate-500">{p.medicalRecordNo}</td>
                <td className="p-4 font-medium text-slate-800">{p.fullName}</td>
                <td className="p-4">
                  <span className="block font-medium text-slate-700">{p.ward?.name || 'Unassigned'}</span>
                  <span className="text-xs text-slate-500">Bed {p.bedNumber}</span>
                </td>
                <td className="p-4 text-slate-600 max-w-xs truncate" title={p.diagnosis || "N/A"}>
                  {p.diagnosis || "N/A"}
                </td>
                <td className="p-4 text-slate-600">
                  {format(new Date(p.admissionDate), "MMM dd, yyyy")}
                </td>
                <td className="p-4">
                  {p.assignments.length > 0 ? (
                    <div className="flex -space-x-2">
                      {p.assignments.map(a => (
                        <div key={a.id} className="h-8 w-8 rounded-full bg-orange-100 border-2 border-white flex items-center justify-center text-xs font-bold text-orange-600" title={a.nurse.name}>
                          {a.nurse.name.substring(0, 2).toUpperCase()}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <span className="text-xs font-medium text-red-500 bg-red-50 px-2 py-1 rounded-full">Unassigned</span>
                  )}
                </td>
                <td className="p-4 text-right">
                  <Link href={`/admin/patients/${p.id}`} className="text-orange-600 hover:text-orange-800 font-medium text-sm">
                    View Details
                  </Link>
                </td>
              </tr>
            ))}
            {patients.length === 0 && (
              <tr>
                <td colSpan={7} className="p-8 text-center text-slate-500">
                  No patients admitted currently.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
