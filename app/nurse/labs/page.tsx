import { getSession } from "@/lib/session"
import { redirect } from "next/navigation"
import { db } from "@/lib/db"

export default async function LabsPage() {
  const session = await getSession();
  if (!session || session.role !== 'NURSE') redirect('/');

  const labReports = await db.labReport.findMany({
    include: {
      patient: true,
      loggedBy: true,
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  const labs = labReports.map((report) => ({
    id: report.id,
    patient: report.patient.fullName,
    test: report.reportType,
    date: new Date(report.createdAt).toLocaleDateString(),
    status: "Results Available"
  }));

  return (
    <div className="p-4 sm:p-6 pb-24 md:pb-6 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800">Lab Results</h1>
          <p className="text-slate-500 mt-1">Recent lab tests for your requested patients.</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <ul className="divide-y divide-slate-100">
          {labs.length === 0 && (
            <li className="p-4 sm:p-6 text-center text-slate-500">No lab results found.</li>
          )}
          {labs.map((lab) => (
            <li key={lab.id} className="p-4 sm:p-6 hover:bg-slate-50 transition">
              <div className="flex justify-between items-start sm:items-center flex-col sm:flex-row gap-4">
                <div>
                  <h3 className="font-semibold text-slate-800">{lab.patient}</h3>
                  <p className="text-sm text-slate-500 mt-1">{lab.test} • <span className="text-slate-400">{lab.date}</span></p>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${lab.status === 'Results Available' ? 'bg-teal-100 text-teal-800' : 'bg-slate-100 text-slate-600'}`}>
                    {lab.status}
                  </span>
                  {lab.status === 'Results Available' && (
                    <button className="text-teal-600 font-medium text-sm hover:underline">View</button>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
