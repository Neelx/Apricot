import { getSession } from "@/lib/session"
import { redirect } from "next/navigation"

export default async function ReportsPage() {
  const session = await getSession();
  if (!session || session.role !== 'NURSE') redirect('/');

  return (
    <div className="p-4 sm:p-6 pb-24 md:pb-6 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800">Reports & Analytics</h1>
          <p className="text-slate-500 mt-1">Key metrics for your shift.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-2">Patients rounding</h3>
          <p className="text-3xl font-bold text-slate-800">12</p>
          <p className="text-sm text-green-600 mt-2 flex items-center gap-1">↑ 2 from yesterday</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-2">Vitals Logged</h3>
          <p className="text-3xl font-bold text-slate-800">48</p>
          <p className="text-sm text-green-600 mt-2 flex items-center gap-1">Completed today</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-2">Medications</h3>
          <p className="text-3xl font-bold text-slate-800">24/24</p>
          <p className="text-sm text-green-600 mt-2 flex items-center gap-1">All dispensed</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-2">Pending Labs</h3>
          <p className="text-3xl font-bold text-amber-600">3</p>
          <p className="text-sm text-amber-600 mt-2 flex items-center gap-1">Awaiting results</p>
        </div>
      </div>
      
      {/* Chart Placeholder */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col justify-center items-center h-64 text-slate-400">
        <svg className="w-16 h-16 mb-4 text-slate-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
        <p>Analytics chart visualization</p>
      </div>
    </div>
  )
}
