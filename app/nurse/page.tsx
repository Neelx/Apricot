import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import Link from "next/link";
import { format } from "date-fns";
import { redirect } from "next/navigation";

export default async function NurseDashboard() {
  const session = await getSession();
  if (!session?.userId) redirect("/login");

  const nurseId = session.userId as string;

  const assignments = await db.patientAssignment.findMany({
    where: { nurseId: nurseId, active: true },
    include: {
      patient: {
        include: {
          ward: true,
          vitals: {
            orderBy: { observedAt: "desc" },
            take: 1
          }
        }
      }
    }
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800">My Patients</h2>
        <span className="text-sm font-medium bg-teal-100 text-teal-800 px-3 py-1 rounded-full">
          {assignments.length} Assigned
        </span>
      </div>

      {assignments.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 text-center text-slate-500">
          No patients are currently assigned to you.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {assignments.map(({ patient }) => (
            <Link key={patient.id} href={`/nurse/patients/${patient.id}`} className="block group">
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 hover:border-teal-400 hover:shadow-md transition flex flex-col h-full">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-lg text-slate-800 group-hover:text-teal-700 transition">{patient.fullName}</h3>
                    <p className="text-xs text-slate-500 font-mono mt-0.5">{patient.medicalRecordNo}</p>
                  </div>
                  <div className="text-right">
                    <span className="block text-sm font-medium text-slate-700">{patient.ward?.name || 'No Ward'}</span>
                    <span className="text-xs text-slate-500">Bed {patient.bedNumber}</span>
                  </div>
                </div>

                <div className="mt-auto pt-4 border-t border-slate-100">
                  <p className="text-xs text-slate-500 mb-2 truncate" title={patient.diagnosis || 'No Diagnosis'}>
                    <span className="font-medium text-slate-700">Diagnosis:</span> {patient.diagnosis || 'N/A'}
                  </p>
                  {patient.vitals.length > 0 ? (
                    <div className="flex items-center justify-between text-xs mt-2">
                      <span className="text-orange-600 font-medium flex items-center gap-1">
                        ♥ {patient.vitals[0].heartRateBpm} bpm
                      </span>
                      <span className="text-teal-600 font-medium">
                        {patient.vitals[0].bpSystolicMmHg}/{patient.vitals[0].bpDiastolicMmHg} mmHg
                      </span>
                      <span className="text-slate-400">
                        {format(new Date(patient.vitals[0].observedAt), "HH:mm")}
                      </span>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400 italic block mt-2">No vitals logged yet</span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
