/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { format } from "date-fns";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  BarChart,
  Bar,
} from "recharts";

type TabOption = 'timeline' | 'vitals' | 'feed-meds' | 'labs' | 'settings';

export default function PatientDashboardView({ patient, isDefaultPassword }: { patient: Record<string, any>, isDefaultPassword?: boolean }) {
  const [activeTab, setActiveTab] = useState<TabOption>('timeline');

  // Password reset state
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [passwordStatus, setPasswordStatus] = useState<{ loading?: boolean, error?: string, success?: boolean }>({});
  const [showPassword, setShowPassword] = useState(false);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordStatus({ error: "Passwords do not match." });
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      setPasswordStatus({ error: "Password must be at least 6 characters." });
      return;
    }

    setPasswordStatus({ loading: true });
    try {
      const payload: any = { newPassword: passwordForm.newPassword };
      if (!isDefaultPassword) {
        payload.currentPassword = passwordForm.currentPassword;
      }
      
      const res = await fetch('/api/patient-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok) {
        setPasswordStatus({ success: true });
        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
        setTimeout(() => {
          setPasswordStatus({});
          window.location.reload(); // Reload to update "isDefaultPassword" state if it was default
        }, 3000);
      } else {
        setPasswordStatus({ error: data.error || 'Failed to update.' });
      }
    } catch {
      setPasswordStatus({ error: 'Network error.' });
    }
  };

  const feedAndMedsLogs = patient.vitals?.filter((v: any) => 
    v.feedDescription || v.feedIntakeMl || v.medicationToOrder || v.urineOutputMl
  ) || [];

  const chartData = (patient.vitals || [])
    .filter((v: any) => v.heartRateBpm || v.bpSystolicMmHg || v.temperatureC)
    .map((v: any) => ({
      time: format(new Date(v.observedAt), "HH:mm"),
      fullDate: format(new Date(v.observedAt), "PPp"),
      hr: v.heartRateBpm,
      sys: v.bpSystolicMmHg,
      dia: v.bpDiastolicMmHg,
      temp: v.temperatureC,
      spo2: v.spo2Percent,
    })).reverse();

  const feedChartData = feedAndMedsLogs
    .filter((v: any) => v.feedIntakeMl || v.urineOutputMl)
    .map((v: any) => ({
      time: format(new Date(v.observedAt), "HH:mm"),
      fullDate: format(new Date(v.observedAt), "PPp"),
      intake: v.feedIntakeMl || 0,
      output: v.urineOutputMl || 0,
    })).reverse();

  // Combine multiple events to timeline
  const rawTimeline = [
    ...(patient.careActivities || []).map((c: any) => ({ ...c, type: 'care', time: c.observedAt })),
    ...(patient.vitals || []).map((v: any) => ({ ...v, type: 'vital', time: v.observedAt })),
    ...(patient.labReports || []).map((l: any) => ({ ...l, type: 'lab', time: l.observedAt }))
  ];
  
  const timelineEvents = rawTimeline.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-800">{patient.fullName}</h2>
          <p className="text-slate-500 mt-1">MRN: <span className="font-mono text-slate-700">{patient.medicalRecordNo}</span></p>
        </div>
        <div className="sm:text-right text-sm text-slate-600 bg-slate-50 p-4 rounded-lg border border-slate-100 self-start">
          <p>Ward: <span className="font-medium text-slate-800">{patient.ward?.name || 'Unassigned'}</span></p>
          <p>Bed: <span className="font-medium text-slate-800">{patient.bedNumber}</span></p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden sticky top-16 z-10">
        <ul className="flex overflow-x-auto divide-x divide-slate-100 no-scrollbar">
          <TabItem id="timeline" label="Timeline" current={activeTab} setTab={setActiveTab} />
          <TabItem id="vitals" label="Vitals" current={activeTab} setTab={setActiveTab} />
          <TabItem id="feed-meds" label="Feed & Meds" current={activeTab} setTab={setActiveTab} />
          <TabItem id="labs" label="Lab Results" current={activeTab} setTab={setActiveTab} />
          <TabItem id="settings" label="Settings" current={activeTab} setTab={setActiveTab} />
        </ul>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 sm:p-6 min-h-[400px]">
        
        {activeTab === 'timeline' && (
          <div className="space-y-6">
            <h3 className="font-semibold text-slate-800 border-b border-slate-100 pb-2 mb-4">Patient Timeline</h3>
            {timelineEvents.length > 0 ? (
              timelineEvents.map((event: any, i: number) => (
                <div key={i} className="relative pl-6 border-l-2 border-slate-200 ml-3 pb-6 last:pb-0">
                  <div className={`absolute w-3 h-3 rounded-full -left-[7px] top-1 ${
                    event.type === 'vital' ? 'bg-blue-500' : event.type === 'lab' ? 'bg-purple-500' : 'bg-teal-500'
                  }`}></div>
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                    <p className="text-xs text-slate-500 font-medium mb-1">
                      {format(new Date(event.time), "PPpp")}
                    </p>
                    {event.type === 'care' && (
                      <>
                        <p className="font-semibold text-slate-800 text-lg">{event.activity}</p>
                        <p className="text-slate-600 mt-1">{event.details}</p>
                      </>
                    )}
                    {event.type === 'vital' && (
                      <>
                        <p className="font-semibold text-slate-800 text-lg">Vitals/Observations Logged</p>
                        <p className="text-slate-600 mt-1 text-sm">
                          {event.heartRateBpm && `HR: ${event.heartRateBpm} | `}
                          {event.bpSystolicMmHg && `BP: ${event.bpSystolicMmHg}/${event.bpDiastolicMmHg} | `}
                          {event.medicationToOrder && `Meds: ${event.medicationToOrder} | `}
                          {event.feedDescription && `Feed: ${event.feedDescription}`}
                        </p>
                      </>
                    )}
                    {event.type === 'lab' && (
                      <>
                        <p className="font-semibold text-purple-800 text-lg">Lab: {event.reportType}</p>
                        <p className="text-purple-600 mt-1">{event.details}</p>
                      </>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-slate-500 italic py-8 text-center">No logs recorded yet.</p>
            )}
          </div>
        )}

        {activeTab === 'vitals' && (
          <div className="space-y-6">
            <h3 className="font-semibold text-slate-800 border-b border-slate-100 pb-2 mb-4">Vitals Trends</h3>
            {chartData.length > 0 ? (
              <div className="h-72 w-full mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: -20 }}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.5} />
                    <XAxis dataKey="time" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip contentStyle={{ borderRadius: '8px', zIndex: 50 }} labelFormatter={(l: any, p: any) => p[0]?.payload?.fullDate || l} />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Line type="monotone" dataKey="hr" name="Heart Rate" stroke="#ef4444" strokeWidth={2} dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="sys" name="BP Systolic" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="dia" name="BP Diastolic" stroke="#60a5fa" strokeWidth={2} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="text-slate-500 italic py-8 text-center">Not enough data to graph vitals.</p>
            )}
          </div>
        )}

        {activeTab === 'feed-meds' && (
          <div className="space-y-6">
            <h3 className="font-semibold text-slate-800 border-b border-slate-100 pb-2 mb-4">Feed Volume Trends & Medications</h3>
            {feedChartData.length > 0 ? (
              <div className="h-64 w-full mb-8">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={feedChartData} margin={{ top: 5, right: 20, bottom: 5, left: -20 }}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.5} />
                    <XAxis dataKey="time" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip contentStyle={{ borderRadius: '8px' }} labelFormatter={(l: any, p: any) => p[0]?.payload?.fullDate || l} />
                    <Legend wrapperStyle={{ fontSize: '12px' }}/>
                    <Bar dataKey="intake" name="Intake (ml)" fill="#f97316" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="output" name="Output (ml)" fill="#eab308" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : null}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {feedAndMedsLogs.length > 0 ? (
                feedAndMedsLogs.map((log: any) => (
                  <div key={log.id} className="p-4 bg-orange-50 rounded-xl border border-orange-100 text-sm">
                    <div className="text-orange-800 font-medium mb-3 border-b border-orange-100 pb-2">
                      {format(new Date(log.observedAt), "PPp - ppp")}
                    </div>
                    <div className="space-y-3">
                      {log.feedDescription && (
                         <div>
                           <span className="text-orange-900 font-semibold block text-xs uppercase tracking-wide opacity-80 mb-1">Feed Taken</span>
                           <span className="text-orange-950 font-medium">{log.feedDescription}</span>
                         </div>
                      )}
                      {log.medicationToOrder && (
                        <div>
                          <span className="text-orange-900 font-semibold block text-xs uppercase tracking-wide opacity-80 mb-1">Medication</span>
                          <span className="text-orange-950 font-medium">{log.medicationToOrder}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-slate-500 italic py-8 col-span-full text-center">No dietary or medication logs available yet.</p>
              )}
            </div>
          </div>
        )}

        {activeTab === 'labs' && (
          <div className="space-y-4">
            <h3 className="font-semibold text-slate-800 border-b border-slate-100 pb-2 mb-4">Actual Lab Results</h3>
            <div className="divide-y border border-slate-200 rounded-xl overflow-hidden divide-slate-100 bg-white">
              {patient.labReports && patient.labReports.length > 0 ? (
                patient.labReports.map((lab: any) => (
                  <div key={lab.id} className="p-4 sm:p-5 flex flex-col justify-between items-start gap-2 text-sm bg-purple-50/30">
                    <div className="flex w-full justify-between items-start">
                      <p className="font-semibold text-purple-900 text-lg">{lab.reportType}</p>
                      <p className="text-sm text-slate-500">{format(new Date(lab.observedAt), "PPP")}</p>
                    </div>
                    <div className="mt-2 bg-white w-full p-4 rounded-lg border border-purple-100">
                      <pre className="whitespace-pre-wrap font-sans text-slate-700">{lab.details}</pre>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-slate-500 italic py-8 text-center bg-slate-50">No labs have been published by the nurse staff.</p>
              )}
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-4 max-w-xl mx-auto py-4">
            <h3 className="font-semibold text-slate-800 border-b border-slate-100 pb-2 mb-4">Account Settings</h3>
            
            <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
              <h4 className="font-semibold text-slate-800 mb-2">Update Password</h4>
              <p className="text-sm text-slate-500 mb-6">Change your default password to keep your portal secure.</p>

              <form onSubmit={handlePasswordChange} className="space-y-4">
                {!isDefaultPassword && (
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Current Password</label>
                    <div className="relative">
                      <input 
                        type={showPassword ? "text" : "password"}
                        required
                        value={passwordForm.currentPassword}
                        onChange={e => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-teal-500/50"
                      />
                    </div>
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">New Password</label>
                  <div className="relative">
                    <input 
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={6}
                      value={passwordForm.newPassword}
                      onChange={e => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-teal-500/50"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-2 text-sm text-slate-500 hover:text-slate-700"
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Confirm New Password</label>
                  <div className="relative">
                    <input 
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={6}
                      value={passwordForm.confirmPassword}
                      onChange={e => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-teal-500/50"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-2 text-sm text-slate-500 hover:text-slate-700"
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>

                {passwordStatus.error && <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">{passwordStatus.error}</p>}
                {passwordStatus.success && <p className="text-sm text-teal-700 bg-teal-50 p-3 rounded-lg font-medium">Password updated successfully!</p>}

                <button 
                  type="submit"
                  disabled={passwordStatus.loading}
                  className="w-full bg-teal-700 hover:bg-teal-800 text-white font-medium py-2 rounded-lg transition disabled:opacity-50"
                >
                  {passwordStatus.loading ? 'Updating...' : 'Update Password'}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function TabItem({ id, label, current, setTab }: { id: TabOption, label: string, current: TabOption, setTab: (t: TabOption) => void }) {
  const active = id === current;
  return (
    <li className="flex-1">
      <button 
        onClick={() => setTab(id)}
        className={`w-full whitespace-nowrap px-4 py-4 text-sm sm:text-base font-medium transition-colors ${active ? 'bg-teal-50 text-teal-700 border-b-2 border-teal-600' : 'hover:bg-slate-50 text-slate-600 border-b-2 border-transparent'}`}
      >
        {label}
      </button>
    </li>
  );
}
