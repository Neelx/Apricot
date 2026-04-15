"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface NurseProps {
  id: string;
  name: string;
  dutyStatus: string;
}

interface PatientProps {
  id: string;
  fullName: string;
  medicalRecordNo: string;
}

export default function AssignStaffForm({ nurses, patients }: { nurses: NurseProps[], patients: PatientProps[] }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleAssign = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());

    try {
      const res = await fetch("/api/assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) throw new Error("Validation Error or DB Error");

      (e.target as HTMLFormElement).reset();
      alert("Assignment matched successfully!");
      router.refresh();
      router.push("/admin/staff");
    } catch {
      alert("Failed to assign staff.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleAssign} className="space-y-4 flex flex-col">
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Select Nurse</label>
        <select required name="nurseId" className="w-full p-2.5 border border-slate-300 rounded-lg">
          <option value="">-- Choose Staff --</option>
          {nurses.map(n => (
            <option key={n.id} value={n.id}>
              {n.name} {n.dutyStatus !== 'ON_DUTY' ? '(Avail.)' : '(Working)'}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Select Admitted Patient</label>
        <select required name="patientId" className="w-full p-2.5 border border-slate-300 rounded-lg">
          <option value="">-- Choose Patient --</option>
          {patients.map(p => (
            <option key={p.id} value={p.id}>
              {p.fullName} ({p.medicalRecordNo})
            </option>
          ))}
        </select>
      </div>

      <button disabled={loading} type="submit" className="w-full mt-4 bg-slate-800 text-white py-2.5 rounded-lg hover:bg-slate-900 transition disabled:opacity-50">
        {loading ? "Assigning..." : "Assign Medical Staff"}
      </button>
    </form>
  );
}
