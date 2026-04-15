/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";

const isoNow = () => new Date().toISOString().slice(0, 16);

export default function NursePatientView({ patientId, initialData }: { patientId: string, initialData: Record<string, any> }) {
  const [patient, setPatient] = useState<Record<string, any>>(initialData);

  const [vitalForm, setVitalForm] = useState({
    observedAt: isoNow(),
    temperatureC: "",
    heartRateBpm: "",
    bpSystolicMmHg: "",
    bpDiastolicMmHg: "",
    spo2Percent: "",
    respiratoryRate: "",
    feedDescription: "",
    urineOutputMl: "",
    medicationToOrder: "",
  });

  const [labReportForm, setLabReportForm] = useState({
    observedAt: isoNow(),
    reportType: "",
    details: "",
  });

  const [loading, setLoading] = useState(false);
  const [labLoading, setLabLoading] = useState(false);

  useEffect(() => {
    const source = new EventSource("/api/stream");
    source.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.patientId === patientId) {
        // Refetch patient data
        fetch(`/api/patients/${patientId}/timeline`)
          .then(res => res.json())
          .then(payload => {
            if (payload && payload.patient) {
              setPatient(payload.patient);
            }
          });
      }
    };
    return () => source.close();
  }, [patientId]);

  const lastVitalTime = patient.vitals && patient.vitals.length > 0 ? new Date(patient.vitals[0].observedAt).getTime() : null;
  const isVitalsOverdue = lastVitalTime ? (new Date().getTime() - lastVitalTime > 2 * 60 * 60 * 1000) : true;

  const submitVitals = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const payload = {
      userId: "temp", // Will be overridden by the server using requireUser()
      observedAt: new Date(vitalForm.observedAt).toISOString(),
      temperatureC: parseFloat(vitalForm.temperatureC) || undefined,
      heartRateBpm: parseInt(vitalForm.heartRateBpm) || undefined,
      bpSystolicMmHg: parseInt(vitalForm.bpSystolicMmHg) || undefined,
      bpDiastolicMmHg: parseInt(vitalForm.bpDiastolicMmHg) || undefined,
      spo2Percent: parseInt(vitalForm.spo2Percent) || undefined,
      respiratoryRate: parseInt(vitalForm.respiratoryRate) || undefined,
      feedDescription: vitalForm.feedDescription || undefined,
      urineOutputMl: parseInt(vitalForm.urineOutputMl) || undefined,
      medicationToOrder: vitalForm.medicationToOrder || undefined,
    };

    try {
      const res = await fetch(`/api/patients/${patientId}/vitals`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok) {
        setVitalForm({
          observedAt: isoNow(),
          temperatureC: "",
          heartRateBpm: "",
          bpSystolicMmHg: "",
          bpDiastolicMmHg: "",
          spo2Percent: "",
          respiratoryRate: "",
          feedDescription: "",
          urineOutputMl: "",
          medicationToOrder: "",
        });
        alert("Vitals logged successfully!");
      } else {
        alert(`Failed to log vitals: ${JSON.stringify(data.issues || data.error)}`);
      }
    } catch (err) {
      alert("Error occurred: " + String(err));
    } finally {
      setLoading(false);
    }
  };

  const submitLabReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setLabLoading(true);

    const payload = {
      userId: "temp", // Will be overridden by the server using requireUser()
      observedAt: new Date(labReportForm.observedAt).toISOString(),
      reportType: labReportForm.reportType || undefined,
      details: labReportForm.details || undefined,
    };

    try {
      const res = await fetch(`/api/patients/${patientId}/lab-reports`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok) {
        setLabReportForm({
          observedAt: isoNow(),
          reportType: "",
          details: "",
        });
        alert("Lab report logged successfully!");
      } else {
        alert(`Failed to log lab report: ${JSON.stringify(data.issues || data.error)}`);
      }
    } catch (err) {
      alert("Error occurred: " + String(err));
    } finally {
      setLabLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Patient Summary Header */}
      <div className="lg:col-span-3 bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">{patient.fullName}</h2>
          <p className="text-black text-sm mt-1">MRN: <span className="font-mono text-slate-700">{patient.medicalRecordNo}</span></p>
        </div>
        <div className="sm:text-right text-sm text-slate-600">
          <p>Ward: <span className="font-medium text-slate-800">{patient.ward?.name || 'Unassigned'}</span></p>
          <p>Bed: <span className="font-medium text-slate-800">{patient.bedNumber}</span></p>
          <p>Admitted: <span className="font-medium text-slate-800">{patient.admissionDate ? format(new Date(patient.admissionDate), "MMM dd, yyyy") : 'N/A'}</span></p>
        </div>
      </div>

      {/* {isVitalsOverdue && (
        <div className="lg:col-span-3 bg-amber-50 rounded-xl p-4 border border-amber-200 text-amber-800 flex items-center gap-3">
          <svg className="w-6 h-6 shrink-0 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <div>
            <p className="font-semibold">Vitals Overdue</p>
            <p className="text-sm opacity-90">It has been more than 2 hours since vitals were last logged for this patient.</p>
          </div>
        </div>
      )} */}

      {/* Log New Vitals Form */}
      <div className="flex flex-col gap-6">
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50">
          <h3 className="font-semibold text-slate-800">Log Vitals</h3>
        </div>
        <div className="p-4">
          <form onSubmit={submitVitals} className="space-y-4 text-sm">
            <div>
              <label className="block text-slate-600 mb-1">Time Observed</label>
              <input 
                type="datetime-local" 
                className="w-full border border-slate-300 p-2 rounded-lg" 
                value={vitalForm.observedAt} 
                onChange={(e) => setVitalForm({ ...vitalForm, observedAt: e.target.value })} 
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-600 mb-1">Heart Rate (bpm)</label>
                <input type="number" placeholder="80" className="w-full border border-slate-300 p-2 rounded-lg" value={vitalForm.heartRateBpm} onChange={(e) => setVitalForm({ ...vitalForm, heartRateBpm: e.target.value })} />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">SpO2 (%)</label>
                <input type="number" placeholder="98" className="w-full border border-slate-300 p-2 rounded-lg" value={vitalForm.spo2Percent} onChange={(e) => setVitalForm({ ...vitalForm, spo2Percent: e.target.value })} />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">BP Systolic</label>
                <input type="number" placeholder="120" className="w-full border border-slate-300 p-2 rounded-lg" value={vitalForm.bpSystolicMmHg} onChange={(e) => setVitalForm({ ...vitalForm, bpSystolicMmHg: e.target.value })} />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">BP Diastolic</label>
                <input type="number" placeholder="80" className="w-full border border-slate-300 p-2 rounded-lg" value={vitalForm.bpDiastolicMmHg} onChange={(e) => setVitalForm({ ...vitalForm, bpDiastolicMmHg: e.target.value })} />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Temp (°C)</label>
                <input type="number" step="0.1" placeholder="36.5" className="w-full border border-slate-300 p-2 rounded-lg" value={vitalForm.temperatureC} onChange={(e) => setVitalForm({ ...vitalForm, temperatureC: e.target.value })} />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Resp. Rate</label>
                <input type="number" placeholder="16" className="w-full border border-slate-300 p-2 rounded-lg" value={vitalForm.respiratoryRate} onChange={(e) => setVitalForm({ ...vitalForm, respiratoryRate: e.target.value })} />
              </div>
              <div className="col-span-2">
                <label className="block text-slate-600 mb-1">Feed Taken</label>
                <input type="text" placeholder="e.g., 150ml milk, solid food portion" className="w-full border border-slate-300 p-2 rounded-lg" value={vitalForm.feedDescription} onChange={(e) => setVitalForm({ ...vitalForm, feedDescription: e.target.value })} />
              </div>
              <div className="col-span-2">
                <label className="block text-slate-600 mb-1">Urine Output (ml)</label>
                <input type="number" placeholder="e.g., 200" className="w-full border border-slate-300 p-2 rounded-lg" value={vitalForm.urineOutputMl} onChange={(e) => setVitalForm({ ...vitalForm, urineOutputMl: e.target.value })} />
              </div>
              <div className="col-span-2">
                <label className="block text-slate-600 mb-1">Medication to be ordered (Optional)</label>
                <input type="text" placeholder="e.g., Paracetamol 500mg" className="w-full border border-slate-300 p-2 rounded-lg" value={vitalForm.medicationToOrder} onChange={(e) => setVitalForm({ ...vitalForm, medicationToOrder: e.target.value })} />
              </div>
            </div>
            <button 
              type="submit" 
              disabled={loading}
              className="w-full mt-2 bg-teal-700 text-white font-medium py-2.5 rounded-lg hover:bg-teal-800 transition disabled:opacity-50"
            >
              {loading ? "Saving..." : "Save Vitals"}
            </button>
          </form>
        </div>
      </div>

      {/* Log Lab Report Form */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50">
          <h3 className="font-semibold text-slate-800">Log Lab Report</h3>
        </div>
        <div className="p-4">
          <form onSubmit={submitLabReport} className="space-y-4 text-sm">
            <div>
              <label className="block text-slate-600 mb-1">Time Observed</label>
              <input type="datetime-local" className="w-full border border-slate-300 p-2 rounded-lg" value={labReportForm.observedAt} onChange={(e) => setLabReportForm({ ...labReportForm, observedAt: e.target.value })} />
            </div>
            <div>
              <label className="block text-slate-600 mb-1">Report Type</label>
              <input type="text" placeholder="e.g., Blood Test, X-Ray" className="w-full border border-slate-300 p-2 rounded-lg" required value={labReportForm.reportType} onChange={(e) => setLabReportForm({ ...labReportForm, reportType: e.target.value })} />
            </div>
            <div>
              <label className="block text-slate-600 mb-1">Details</label>
              <textarea placeholder="e.g., Hemoglobin 14g/dL..." className="w-full border border-slate-300 p-2 rounded-lg" rows={3} required value={labReportForm.details} onChange={(e) => setLabReportForm({ ...labReportForm, details: e.target.value })} />
            </div>
            <button 
              type="submit" 
              disabled={labLoading}
              className="w-full mt-2 bg-indigo-700 text-white font-medium py-2.5 rounded-lg hover:bg-indigo-800 transition disabled:opacity-50"
            >
              {labLoading ? "Saving..." : "Save Report"}
            </button>
          </form>
        </div>
      </div>
      </div>

      {/* Patient Timeline */}
      <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50">
          <h3 className="font-semibold text-slate-800">Timeline</h3>
        </div>
        <div className="p-4 h-150 overflow-y-auto no-scrollbar space-y-4">
          <h4 className="text-sm font-semibold text-black uppercase tracking-wider mb-2 border-b pb-1">Vitals Log</h4>
          {patient.vitals && patient.vitals.length > 0 ? (
            patient.vitals.map((v: any) => (
              <div key={v.id} className="p-3 bg-slate-50 rounded-lg border border-slate-100 text-sm">
                <div className="flex justify-between items-center text-black text-xs mb-2">
                  <span>{format(new Date(v.observedAt), "PPpp")}</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {v.heartRateBpm && <div><span className="text-black block text-xs">Heart Rate</span><span className="font-medium text-black">{v.heartRateBpm} bpm</span></div>}
                  {v.spo2Percent && <div><span className="text-black block text-xs">SpO2</span><span className="font-medium text-black">{v.spo2Percent} %</span></div>}
                  {v.bpSystolicMmHg && v.bpDiastolicMmHg && <div><span className="text-black block text-xs">BP</span><span className="font-medium text-black">{v.bpSystolicMmHg}/{v.bpDiastolicMmHg}</span></div>}
                  {v.temperatureC && <div><span className="text-black block text-xs">Temp</span><span className="font-medium text-black">{v.temperatureC} °C</span></div>}
                  {v.respiratoryRate && <div><span className="text-black block text-xs">Resp Rate</span><span className="font-medium text-black">{v.respiratoryRate} /min</span></div>}
                </div>
                {(v.feedDescription || v.urineOutputMl || v.medicationToOrder) && (
                  <div className="mt-3 pt-2 border-t border-slate-100 space-y-1">
                    {v.feedDescription && <p><span className="font-semibold text-black text-xs">Feed:</span> <span className="font-medium text-black">{v.feedDescription}</span></p>}
                    {v.urineOutputMl && <p><span className="font-semibold text-black text-xs">Urine Output:</span> <span className="font-medium text-black">{v.urineOutputMl} ml</span></p>}
                    {v.medicationToOrder && <p><span className="font-semibold text-black text-xs">Medication Order:</span> <span className="font-medium text-black">{v.medicationToOrder}</span></p>}
                  </div>
                )}
              </div>
            ))
          ) : (
            <p className="text-sm text-black italic">No vitals logged yet.</p>
          )}

          <h4 className="text-sm font-semibold text-black uppercase tracking-wider mb-2 border-b pb-1 mt-6">Lab Reports</h4>
          {patient.labReports && patient.labReports.length > 0 ? (
            patient.labReports.map((report: any) => (
              <div key={report.id} className="p-3 bg-indigo-50 rounded-lg border border-indigo-100 text-sm">
                <div className="flex justify-between items-center text-black text-xs mb-1">
                  <span>{format(new Date(report.observedAt), "PPpp")}</span>
                </div>
                <p className="font-semibold text-black">{report.reportType}</p>
                <p className="text-black font-medium mt-1 whitespace-pre-wrap">{report.details}</p>
              </div>
            ))
          ) : (
            <p className="text-sm text-black italic">No lab reports yet.</p>
          )}

          <h4 className="text-sm font-semibold text-black uppercase tracking-wider mb-2 border-b pb-1 mt-6">Care Activities</h4>
          {patient.careActivities && patient.careActivities.length > 0 ? (
            patient.careActivities.map((a: any) => (
              <div key={a.id} className="p-3 bg-teal-50 rounded-lg border border-teal-100 text-sm">
                <div className="flex justify-between items-center text-black text-xs mb-1">
                  <span>{format(new Date(a.observedAt), "PPpp")}</span>
                </div>
                <p className="font-semibold text-black">{a.activity}</p>
                <p className="text-black font-medium mt-1 whitespace-pre-wrap">{a.details}</p>
              </div>
            ))
          ) : (
            <p className="text-sm text-black italic">No activities logged yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
