import { db } from "@/lib/db";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";

export default async function AdminDashboard() {
  const wards = await db.ward.findMany({
    include: { _count: { select: { patients: true } } }
  });

  const totalCapacity = wards.reduce((sum, w) => sum + w.capacity, 0);
  const totalOccupancy = wards.reduce((sum, w) => sum + w._count.patients, 0);
  const occupancyRate = totalCapacity > 0 ? (totalOccupancy / totalCapacity) * 100 : 0;

  const nursesOnDuty = await db.user.count({
    where: { role: "NURSE", dutyStatus: "ON_DUTY" }
  });
  const totalNurses = await db.user.count({ where: { role: "NURSE" } });

  const recentLogs = await db.careActivity.findMany({
    take: 10,
    orderBy: { createdAt: "desc" },
    include: { loggedBy: true, patient: true }
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800">Dashboard Overview</h2>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 flex flex-col">
          <span className="text-slate-500 font-medium">Real-time Occupancy</span>
          <span className="text-3xl font-bold text-slate-800 mt-2">{totalOccupancy} / {totalCapacity}</span>
          <span className="text-sm text-green-600 font-medium mt-2">{occupancyRate.toFixed(1)}% Capacity</span>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 flex flex-col">
          <span className="text-slate-500 font-medium">Staffing Metrics (Nurses)</span>
          <span className="text-3xl font-bold text-slate-800 mt-2">{nursesOnDuty} <span className="text-xl text-slate-400 font-normal"> / {totalNurses}</span></span>
          <span className="text-sm text-orange-600 font-medium mt-2">Currently On Duty</span>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 flex flex-col justify-center gap-2">
          <span className="text-slate-500 font-medium mb-1">Quick Actions</span>
          <Link href="/admin/patients?new=true" className="w-full bg-orange-100 text-orange-700 py-2 rounded-lg font-medium text-center hover:bg-orange-200 transition text-sm">
            + New Admission
          </Link>
          <Link href="/admin/staff?new=true" className="w-full bg-slate-100 text-slate-700 py-2 rounded-lg font-medium text-center hover:bg-slate-200 transition text-sm">
            + Onboard Staff
          </Link>
        </div>
      </div>

      {/* Under Metrics */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Ward by Ward Status */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden flex flex-col">
          <div className="border-b border-slate-50 p-6">
            <h3 className="font-semibold text-lg text-slate-800">Ward-by-Ward Status</h3>
          </div>
          <div className="p-6 space-y-4">
            {wards.map(w => {
              const perc = w.capacity > 0 ? (w._count.patients / w.capacity) * 100 : 0;
              return (
                <div key={w.id}>
                  <div className="flex justify-between text-sm mb-1 uppercase tracking-wider">
                    <span className="font-bold text-slate-700">{w.name}</span>
                    <span className="font-medium text-slate-500">{w._count.patients} / {w.capacity} Beds</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5">
                    <div className={`h-2.5 rounded-full ${perc > 80 ? 'bg-red-500' : 'bg-emerald-500'}`} style={{ width: `${perc}%` }}></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Global Activity Log */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden flex flex-col">
          <div className="border-b border-slate-50 p-6">
            <h3 className="font-semibold text-lg text-slate-800">Global Activity Log</h3>
          </div>
          <div className="p-6">
            {recentLogs.length === 0 ? (
              <p className="text-slate-400 text-center py-4">No recent activity.</p>
            ) : (
              <ul className="space-y-4">
                {recentLogs.map(log => (
                  <li key={log.id} className="flex gap-4">
                    <div className="bg-orange-100 text-orange-600 rounded-full h-8 w-8 flex items-center justify-center shrink-0 uppercase font-bold text-xs mt-1">
                      {log.loggedBy.name[0]}
                    </div>
                    <div>
                      <p className="text-sm text-slate-700">
                        <span className="font-semibold">{log.loggedBy.name}</span> {" "}
                        performed <span className="font-medium">{log.activity}</span> for {" "}
                        <span className="font-medium">{log.patient.fullName}</span>
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {formatDistanceToNow(log.createdAt, { addSuffix: true })}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
