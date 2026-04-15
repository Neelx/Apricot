import { db } from "@/lib/db";
import AssignStaffForm from "./assign-form";
import Link from "next/link";
import { DeleteStaffButton } from "./DeleteStaffButton";

export default async function StaffDirectoryPage() {
  const staff = await db.user.findMany({
    where: { role: { in: ["NURSE", "ADMIN"] } },
    include: {
      assignments: {
        where: { active: true },
        include: { patient: true }
      }
    }
  });

  const patients = await db.patient.findMany({
    orderBy: { fullName: "asc" }
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Staff Directory</h2>
          <p className="text-slate-500 mt-1">Manage personnel, duty states, and patient assignments.</p>
        </div>
        <Link href="/admin/staff/new" className="bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition">
          + Onboard Staff
        </Link>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50 min-w-max">
            <h3 className="font-semibold text-lg text-slate-800">Personnel Roster</h3>
            <span className="text-sm font-medium text-slate-500">{staff.length} Total</span>
          </div>
          <table className="w-full text-left border-collapse min-w-max">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider bg-white">
                <th className="p-4">Name</th>
                <th className="p-4">Role</th>
                <th className="p-4">Duty Status</th>
                <th className="p-4">Current Assignments</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {staff.map(member => (
                <tr key={member.id} className="hover:bg-slate-50 transition bg-white">
                  <td className="p-4 font-medium text-slate-800 flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center font-bold text-xs uppercase">
                      {member.name[0]}
                    </div>
                    <div>
                      {member.name}
                      <p className="text-xs text-slate-500 font-normal">{member.email}</p>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                      {member.role}
                    </span>
                  </td>
                  <td className="p-4">
                    {member.dutyStatus === "ON_DUTY" ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">● On Duty</span>
                    ) : member.dutyStatus === "OFF_DUTY" ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600">○ Off Duty</span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800">On Break</span>
                    )}
                  </td>
                  <td className="p-4">
                    {member.assignments.length === 0 ? (
                      <span className="text-slate-400 text-xs">No active assignments</span>
                    ) : (
                      <div className="flex flex-wrap gap-1">
                        {member.assignments.map(a => (
                          <span key={a.id} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-orange-50 text-orange-700 border border-orange-100">
                            {a.patient.fullName}
                          </span>
                        ))}
                      </div>
                    )}
                  </td>
                  <td className="p-4">
                    {member.role !== 'ADMIN' && (
                      <DeleteStaffButton id={member.id} />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col h-max">
          <h3 className="font-semibold text-lg text-slate-800 mb-1">Assign Nurse to Patient</h3>
          <p className="text-sm text-slate-500 mb-6">Create a link between medical staff and an admitted patient.</p>
          <AssignStaffForm nurses={staff.filter(s => s.role === 'NURSE')} patients={patients} />
        </div>
      </div>
    </div>
  );
}
