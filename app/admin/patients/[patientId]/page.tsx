import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { notFound } from "next/navigation";
import Link from "next/link";
import { DeletePatientButton } from "./DeletePatientButton";

export default async function AdminPatientDetailsPage({ params }: { params: Promise<{ patientId: string }> }) {
  const session = await getSession();
  if (!session?.userId) redirect("/login");

  const { patientId } = await params;

  const patient = await db.patient.findUnique({
    where: { id: patientId },
    include: {
      ward: true,
      vitals: { orderBy: { observedAt: "desc" }, take: 10 },
      careActivities: { orderBy: { observedAt: "desc" }, take: 10 },
      labReports: { orderBy: { observedAt: "desc" }, take: 10 },
      milestones: { orderBy: { createdAt: "desc" } }
    }
  });

  if (!patient) return <div className="p-8">Patient not found.</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{patient.fullName}</h1>
          <p className="text-black">MRN: {patient.medicalRecordNo} | Bed: {patient.bedNumber}</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Note: In a full app, we would have an edit form. */}
          <Link href={`/admin/patients`} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-lg transition">
            Back
          </Link>
          <DeletePatientButton id={patient.id} />
        </div>
      </div>
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <h2 className="text-xl font-semibold mb-4">Patient Data</h2>
        <p className="text-slate-600">The detailed view is under construction based on the new Ethereal Clinic design system. However, this page is now accessible.</p>
        
        <div className="mt-8">
          <h3 className="text-lg font-semibold mb-4 text-slate-800 border-b pb-2">Vitals Log</h3>
          {patient.vitals && patient.vitals.length > 0 ? (
            <div className="space-y-4">
              {patient.vitals.map((v) => (
                <div key={v.id} className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                  <div className="flex justify-between mb-2">
                    <span className="font-semibold text-teal-700">Vitals</span>
                    <span className="text-xs text-black">{new Date(v.observedAt).toLocaleString()}</span>
                  </div>
                  <div className="text-sm text-black grid grid-cols-2 md:grid-cols-4 gap-2">
                    {v.heartRateBpm && <div><span className="text-black font-semibold">HR: </span>{v.heartRateBpm} bpm</div>}
                    {v.spo2Percent && <div><span className="text-black font-semibold">SpO2: </span>{v.spo2Percent}%</div>}
                    {v.bpSystolicMmHg && v.bpDiastolicMmHg && <div><span className="text-black font-semibold">BP: </span>{v.bpSystolicMmHg}/{v.bpDiastolicMmHg}</div>}
                    {v.temperatureC && <div><span className="text-black font-semibold">Temp: </span>{v.temperatureC}°C</div>}
                    {v.respiratoryRate && <div><span className="text-black font-semibold">Resp: </span>{v.respiratoryRate} /min</div>}
                  </div>
                  {(v.feedDescription || v.urineOutputMl) && (
                    <div className="mt-2 pt-2 border-t border-slate-200 text-sm text-black">
                      {v.feedDescription && <div><span className="text-black font-semibold">Feed: </span>{v.feedDescription}</div>}
                      {v.urineOutputMl && <div><span className="text-black font-semibold">Urine Output: </span>{v.urineOutputMl}ml</div>}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-black italic">No vitals logged yet.</p>
          )}
        </div>

        <div className="mt-8">
          <h3 className="text-lg font-semibold mb-4 text-slate-800 border-b pb-2">Lab Reports</h3>
          {patient.labReports && patient.labReports.length > 0 ? (
            <div className="space-y-4">
              {patient.labReports.map((report) => (
                <div key={report.id} className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                  <div className="flex justify-between mb-2">
                    <span className="font-semibold text-indigo-700">{report.reportType}</span>
                    <span className="text-xs text-black">{new Date(report.observedAt).toLocaleString()}</span>
                  </div>
                  <p className="text-sm font-medium text-black whitespace-pre-wrap">{report.details}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-black italic">No lab reports found.</p>
          )}
        </div>

        <div className="mt-8">
          <h3 className="text-lg font-semibold mb-4 text-slate-800 border-b pb-2">Care Activities</h3>
          {patient.careActivities && patient.careActivities.length > 0 ? (
            <div className="space-y-4">
              {patient.careActivities.map((activity) => (
                <div key={activity.id} className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                  <div className="flex justify-between mb-2">
                    <span className="font-semibold text-purple-800">{activity.activity}</span>
                    <span className="text-xs text-black">{new Date(activity.observedAt).toLocaleString()}</span>
                  </div>
                  <p className="text-sm font-medium text-black whitespace-pre-wrap">{activity.details}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-black italic">No care activities logged.</p>
          )}
        </div>
      </div>
    </div>
  );
}
