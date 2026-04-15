"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";

type User = {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "NURSE" | "PATIENT";
};

type Patient = {
  id: string;
  fullName: string;
  room: string;
  medicalRecordNo: string;
  latestVital: {
    observedAt: string;
    heartRateBpm: number | null;
    temperatureC: number | null;
    spo2Percent: number | null;
  } | null;
};

type TimelineResponse = {
  patient: {
    id: string;
    fullName: string;
    room: string;
    medicalRecordNo: string;
  };
  vitals: Array<{
    id: string;
    observedAt: string;
    recordedAt: string;
    temperatureC: number | null;
    heartRateBpm: number | null;
    bpSystolicMmHg: number | null;
    bpDiastolicMmHg: number | null;
    spo2Percent: number | null;
    respiratoryRate: number | null;
    feedIntakeMl: number | null;
    feedDescription: string | null;
    notes: string | null;
    createdBy: { name: string; role: string };
  }>;
  activities: Array<{
    id: string;
    observedAt: string;
    activity: string;
    details: string;
    shareable: boolean;
    loggedBy: { name: string; role: string };
  }>;
  milestones: Array<{
    id: string;
    title: string;
    description: string;
    status: string;
    shareable: boolean;
    createdAt: string;
    loggedBy: { name: string; role: string };
  }>;
};

const isoNow = () => new Date().toISOString().slice(0, 16);

export default function Dashboard() {
  const [users, setUsers] = useState<User[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string>("");
  const [patients, setPatients] = useState<Patient[]>([]);
  const [activePatientId, setActivePatientId] = useState<string>("");
  const [timeline, setTimeline] = useState<TimelineResponse | null>(null);
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const [vitalForm, setVitalForm] = useState({
    observedAt: isoNow(),
    temperatureC: "",
    heartRateBpm: "",
    bpSystolicMmHg: "",
    bpDiastolicMmHg: "",
    spo2Percent: "",
    respiratoryRate: "",
    feedIntakeMl: "",
    feedDescription: "",
    notes: "",
    overrideReason: "",
  });

  const [activityForm, setActivityForm] = useState({
    observedAt: isoNow(),
    activity: "",
    details: "",
    shareable: true,
  });

  const [milestoneForm, setMilestoneForm] = useState({
    title: "",
    description: "",
    status: "PENDING",
    shareable: true,
  });

  const currentUser = useMemo(
    () => users.find((user) => user.id === currentUserId) ?? null,
    [users, currentUserId],
  );

  const canEdit = currentUser?.role === "NURSE" || currentUser?.role === "ADMIN";
  const canCreateMilestone = currentUser?.role === "ADMIN";

  const fetchUsers = useCallback(async () => {
    const response = await fetch("/api/users");
    const payload = await response.json();
    setUsers(payload.users ?? []);
    if (!currentUserId && payload.users?.[0]) {
      setCurrentUserId(payload.users[0].id);
    }
  }, [currentUserId]);

  const fetchPatients = useCallback(async (userId: string) => {
    if (!userId) return;

    const response = await fetch(`/api/patients?userId=${userId}`);
    const payload = await response.json();

    if (!response.ok) {
      setError(payload.error ?? "Failed to fetch patients");
      return;
    }

    setPatients(payload.patients ?? []);

    if (payload.patients?.length) {
      setActivePatientId((existingId: string) =>
        payload.patients.some((patient: Patient) => patient.id === existingId)
          ? existingId
          : payload.patients[0].id,
      );
    } else {
      setActivePatientId("");
      setTimeline(null);
    }
  }, []);

  const fetchTimeline = useCallback(async (userId: string, patientId: string) => {
    if (!userId || !patientId) return;

    setLoading(true);
    const response = await fetch(`/api/patients/${patientId}/timeline?userId=${userId}`);
    const payload = await response.json();
    setLoading(false);

    if (!response.ok) {
      setError(payload.error ?? "Failed to fetch timeline");
      return;
    }

    setError("");
    setTimeline(payload);
  }, []);

  useEffect(() => {
    void (async () => {
      await fetchUsers();
    })();
  }, [fetchUsers]);

  useEffect(() => {
    if (!currentUserId) return;

    void (async () => {
      await fetchPatients(currentUserId);
    })();
  }, [currentUserId, fetchPatients]);

  useEffect(() => {
    if (!currentUserId || !activePatientId) return;

    void (async () => {
      await fetchTimeline(currentUserId, activePatientId);
    })();
  }, [currentUserId, activePatientId, fetchTimeline]);

  useEffect(() => {
    if (!currentUserId) return;

    const source = new EventSource("/api/stream");
    source.onmessage = (event) => {
      const data = JSON.parse(event.data) as { patientId?: string };
      if (!data.patientId) return;

      if (!activePatientId || data.patientId === activePatientId) {
        fetchTimeline(currentUserId, activePatientId);
        fetchPatients(currentUserId);
      }
    };

    source.onerror = () => {
      source.close();
    };

    return () => source.close();
  }, [currentUserId, activePatientId, fetchPatients, fetchTimeline]);

  function asNumber(value: string) {
    if (!value.trim()) return undefined;
    const parsed = Number(value);
    return Number.isNaN(parsed) ? undefined : parsed;
  }

  async function submitVital(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!currentUserId || !activePatientId) return;

    const payload = {
      userId: currentUserId,
      observedAt: new Date(vitalForm.observedAt).toISOString(),
      temperatureC: asNumber(vitalForm.temperatureC),
      heartRateBpm: asNumber(vitalForm.heartRateBpm),
      bpSystolicMmHg: asNumber(vitalForm.bpSystolicMmHg),
      bpDiastolicMmHg: asNumber(vitalForm.bpDiastolicMmHg),
      spo2Percent: asNumber(vitalForm.spo2Percent),
      respiratoryRate: asNumber(vitalForm.respiratoryRate),
      feedIntakeMl: asNumber(vitalForm.feedIntakeMl),
      feedDescription: vitalForm.feedDescription || undefined,
      notes: vitalForm.notes || undefined,
      overrideReason: vitalForm.overrideReason || undefined,
    };

    const response = await fetch(`/api/patients/${activePatientId}/vitals`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const result = await response.json();
    if (!response.ok) {
      setError(result.error ?? "Failed to create vital");
      return;
    }

    setVitalForm((previous) => ({ ...previous, notes: "", overrideReason: "" }));
    fetchTimeline(currentUserId, activePatientId);
    fetchPatients(currentUserId);
  }

  async function submitActivity(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!currentUserId || !activePatientId) return;

    const payload = {
      userId: currentUserId,
      observedAt: new Date(activityForm.observedAt).toISOString(),
      activity: activityForm.activity,
      details: activityForm.details,
      shareable: activityForm.shareable,
    };

    const response = await fetch(`/api/patients/${activePatientId}/care-activities`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const result = await response.json();
    if (!response.ok) {
      setError(result.error ?? "Failed to create activity");
      return;
    }

    setActivityForm({ observedAt: isoNow(), activity: "", details: "", shareable: true });
    fetchTimeline(currentUserId, activePatientId);
  }

  async function submitMilestone(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!currentUserId || !activePatientId) return;

    const response = await fetch(`/api/patients/${activePatientId}/milestones`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: currentUserId, ...milestoneForm }),
    });

    const result = await response.json();
    if (!response.ok) {
      setError(result.error ?? "Failed to create milestone");
      return;
    }

    setMilestoneForm({ title: "", description: "", status: "PENDING", shareable: true });
    fetchTimeline(currentUserId, activePatientId);
  }

  return (
    <div className="min-h-screen bg-zinc-50 p-6 text-zinc-900">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="rounded-xl border bg-white p-4 shadow-sm">
          <h1 className="text-2xl font-semibold">Apricot Rehab Care Platform</h1>
          <p className="text-sm text-zinc-600">
            Real-time vitals, care activities, and recovery progress across nurse, admin, and
            patient/relative roles.
          </p>
        </header>

        <section className="grid gap-4 rounded-xl border bg-white p-4 shadow-sm md:grid-cols-3">
          <label className="text-sm font-medium md:col-span-1">
            Active User
            <select
              className="mt-1 w-full rounded-md border px-3 py-2"
              value={currentUserId}
              onChange={(event) => setCurrentUserId(event.target.value)}
            >
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name} ({user.role})
                </option>
              ))}
            </select>
          </label>

          <label className="text-sm font-medium md:col-span-2">
            Patient
            <select
              className="mt-1 w-full rounded-md border px-3 py-2"
              value={activePatientId}
              onChange={(event) => setActivePatientId(event.target.value)}
              disabled={!patients.length}
            >
              {patients.length ? (
                patients.map((patient) => (
                  <option key={patient.id} value={patient.id}>
                    {patient.fullName} ({patient.medicalRecordNo}) - Room {patient.room}
                  </option>
                ))
              ) : (
                <option value="">No patients in your scope</option>
              )}
            </select>
          </label>

          {currentUser ? (
            <p className="md:col-span-3 text-xs text-zinc-500">
              Logged as <strong>{currentUser.name}</strong> ({currentUser.role}).
            </p>
          ) : null}
        </section>

        {error ? <p className="rounded-md border border-red-200 bg-red-50 p-3 text-red-700">{error}</p> : null}

        {loading ? <p className="text-sm text-zinc-500">Loading timeline...</p> : null}

        {timeline ? (
          <section className="grid gap-6 lg:grid-cols-3">
            <article className="space-y-4 rounded-xl border bg-white p-4 shadow-sm lg:col-span-2">
              <h2 className="text-lg font-semibold">Vitals & Intake</h2>
              <div className="space-y-3">
                {timeline.vitals.map((vital) => (
                  <div key={vital.id} className="rounded-lg border p-3 text-sm">
                    <p className="font-medium">
                      {new Date(vital.observedAt).toLocaleString()} · by {vital.createdBy.name}
                    </p>
                    <p className="text-zinc-700">
                      Temp: {vital.temperatureC ?? "-"}°C · HR: {vital.heartRateBpm ?? "-"} bpm · BP: {vital.bpSystolicMmHg ?? "-"}/{vital.bpDiastolicMmHg ?? "-"} mmHg · SpO₂: {vital.spo2Percent ?? "-"}% · RR: {vital.respiratoryRate ?? "-"}
                    </p>
                    <p className="text-zinc-700">
                      Feed: {vital.feedIntakeMl ?? "-"} ml · {vital.feedDescription ?? "No description"}
                    </p>
                    {vital.notes ? <p className="text-zinc-600">Notes: {vital.notes}</p> : null}
                  </div>
                ))}
              </div>
            </article>

            <article className="space-y-4 rounded-xl border bg-white p-4 shadow-sm">
              <h2 className="text-lg font-semibold">Recovery Milestones</h2>
              <div className="space-y-3">
                {timeline.milestones.map((milestone) => (
                  <div key={milestone.id} className="rounded-lg border p-3 text-sm">
                    <p className="font-medium">
                      {milestone.title} · {milestone.status}
                    </p>
                    <p className="text-zinc-700">{milestone.description}</p>
                    <p className="text-xs text-zinc-500">
                      Added by {milestone.loggedBy.name} on {new Date(milestone.createdAt).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            </article>

            <article className="space-y-4 rounded-xl border bg-white p-4 shadow-sm lg:col-span-3">
              <h2 className="text-lg font-semibold">Care Activities</h2>
              <div className="grid gap-3 md:grid-cols-2">
                {timeline.activities.map((activity) => (
                  <div key={activity.id} className="rounded-lg border p-3 text-sm">
                    <p className="font-medium">{activity.activity}</p>
                    <p className="text-zinc-700">{activity.details}</p>
                    <p className="text-xs text-zinc-500">
                      {new Date(activity.observedAt).toLocaleString()} · by {activity.loggedBy.name}
                    </p>
                  </div>
                ))}
              </div>
            </article>

            {canEdit ? (
              <article className="space-y-4 rounded-xl border bg-white p-4 shadow-sm lg:col-span-3">
                <h2 className="text-lg font-semibold">Log Clinical Data</h2>
                <div className="grid gap-6 lg:grid-cols-2">
                  <form className="space-y-2 rounded-lg border p-3" onSubmit={submitVital}>
                    <h3 className="font-medium">Add Vitals / Intake</h3>
                    <input
                      type="datetime-local"
                      value={vitalForm.observedAt}
                      onChange={(event) =>
                        setVitalForm((previous) => ({ ...previous, observedAt: event.target.value }))
                      }
                      className="w-full rounded border px-2 py-1"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input placeholder="Temp °C" className="rounded border px-2 py-1" value={vitalForm.temperatureC} onChange={(event) => setVitalForm((previous) => ({ ...previous, temperatureC: event.target.value }))} />
                      <input placeholder="HR bpm" className="rounded border px-2 py-1" value={vitalForm.heartRateBpm} onChange={(event) => setVitalForm((previous) => ({ ...previous, heartRateBpm: event.target.value }))} />
                      <input placeholder="BP systolic" className="rounded border px-2 py-1" value={vitalForm.bpSystolicMmHg} onChange={(event) => setVitalForm((previous) => ({ ...previous, bpSystolicMmHg: event.target.value }))} />
                      <input placeholder="BP diastolic" className="rounded border px-2 py-1" value={vitalForm.bpDiastolicMmHg} onChange={(event) => setVitalForm((previous) => ({ ...previous, bpDiastolicMmHg: event.target.value }))} />
                      <input placeholder="SpO₂ %" className="rounded border px-2 py-1" value={vitalForm.spo2Percent} onChange={(event) => setVitalForm((previous) => ({ ...previous, spo2Percent: event.target.value }))} />
                      <input placeholder="Respiratory rate" className="rounded border px-2 py-1" value={vitalForm.respiratoryRate} onChange={(event) => setVitalForm((previous) => ({ ...previous, respiratoryRate: event.target.value }))} />
                      <input placeholder="Feed intake ml" className="rounded border px-2 py-1" value={vitalForm.feedIntakeMl} onChange={(event) => setVitalForm((previous) => ({ ...previous, feedIntakeMl: event.target.value }))} />
                      <input placeholder="What eaten" className="rounded border px-2 py-1" value={vitalForm.feedDescription} onChange={(event) => setVitalForm((previous) => ({ ...previous, feedDescription: event.target.value }))} />
                    </div>
                    <textarea placeholder="Notes (shareable if clinically appropriate)" className="w-full rounded border px-2 py-1" value={vitalForm.notes} onChange={(event) => setVitalForm((previous) => ({ ...previous, notes: event.target.value }))} />
                    <input placeholder="Override reason (required for unusual values)" className="w-full rounded border px-2 py-1" value={vitalForm.overrideReason} onChange={(event) => setVitalForm((previous) => ({ ...previous, overrideReason: event.target.value }))} />
                    <button className="rounded bg-zinc-900 px-4 py-2 text-sm font-medium text-white" type="submit">
                      Save Vital
                    </button>
                  </form>

                  <form className="space-y-2 rounded-lg border p-3" onSubmit={submitActivity}>
                    <h3 className="font-medium">Add Care Activity</h3>
                    <input
                      type="datetime-local"
                      value={activityForm.observedAt}
                      onChange={(event) =>
                        setActivityForm((previous) => ({ ...previous, observedAt: event.target.value }))
                      }
                      className="w-full rounded border px-2 py-1"
                    />
                    <input
                      placeholder="Activity title"
                      className="w-full rounded border px-2 py-1"
                      value={activityForm.activity}
                      onChange={(event) =>
                        setActivityForm((previous) => ({ ...previous, activity: event.target.value }))
                      }
                    />
                    <textarea
                      placeholder="Details"
                      className="w-full rounded border px-2 py-1"
                      value={activityForm.details}
                      onChange={(event) =>
                        setActivityForm((previous) => ({ ...previous, details: event.target.value }))
                      }
                    />
                    <label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={activityForm.shareable}
                        onChange={(event) =>
                          setActivityForm((previous) => ({ ...previous, shareable: event.target.checked }))
                        }
                      />
                      Shareable to patient/relative
                    </label>
                    <button className="rounded bg-zinc-900 px-4 py-2 text-sm font-medium text-white" type="submit">
                      Save Activity
                    </button>
                  </form>
                </div>

                {canCreateMilestone ? (
                  <form className="space-y-2 rounded-lg border p-3" onSubmit={submitMilestone}>
                    <h3 className="font-medium">Add Recovery Milestone (Admin)</h3>
                    <div className="grid gap-2 md:grid-cols-3">
                      <input
                        placeholder="Milestone title"
                        className="rounded border px-2 py-1 md:col-span-1"
                        value={milestoneForm.title}
                        onChange={(event) =>
                          setMilestoneForm((previous) => ({ ...previous, title: event.target.value }))
                        }
                      />
                      <input
                        placeholder="Description"
                        className="rounded border px-2 py-1 md:col-span-1"
                        value={milestoneForm.description}
                        onChange={(event) =>
                          setMilestoneForm((previous) => ({ ...previous, description: event.target.value }))
                        }
                      />
                      <select
                        className="rounded border px-2 py-1 md:col-span-1"
                        value={milestoneForm.status}
                        onChange={(event) =>
                          setMilestoneForm((previous) => ({ ...previous, status: event.target.value }))
                        }
                      >
                        <option value="PENDING">PENDING</option>
                        <option value="IN_PROGRESS">IN_PROGRESS</option>
                        <option value="DONE">DONE</option>
                      </select>
                    </div>
                    <label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={milestoneForm.shareable}
                        onChange={(event) =>
                          setMilestoneForm((previous) => ({ ...previous, shareable: event.target.checked }))
                        }
                      />
                      Shareable to patient/relative
                    </label>
                    <button className="rounded bg-zinc-900 px-4 py-2 text-sm font-medium text-white" type="submit">
                      Save Milestone
                    </button>
                  </form>
                ) : null}
              </article>
            ) : null}
          </section>
        ) : (
          <section className="rounded-xl border bg-white p-4 text-sm text-zinc-600 shadow-sm">
            Select a user and patient to view timeline.
          </section>
        )}
      </div>
    </div>
  );
}
