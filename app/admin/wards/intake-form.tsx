"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function IntakeForm({ wards }: { wards: { id: string; name: string; capacity: number }[] }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleIntake = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());

    try {
      const res = await fetch("/api/patients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const payload = await res.json().catch(() => null);
        throw new Error(payload?.error || "Validation Error or DB Error");
      }

      (e.target as HTMLFormElement).reset();
      alert("Patient Admissions successful!");
      router.refresh();
      router.push("/admin/patients");
    } catch (error) {
      alert(error instanceof Error ? error.message : "Failed admission intake.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleIntake} className="space-y-6 w-full max-w-3xl">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
          <input required name="fullName" type="text" className="w-full p-2.5 border border-slate-300 rounded-lg" placeholder="John Doe" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Medical Record Number (MRN)</label>
          <input required name="medicalRecordNo" type="text" className="w-full p-2.5 border border-slate-300 rounded-lg" placeholder="MRN-XXXX" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Date of Birth</label>
          <input required name="dateOfBirth" type="date" className="w-full p-2.5 border border-slate-300 rounded-lg" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Contact Information</label>
          <input name="contactInfo" type="text" className="w-full p-2.5 border border-slate-300 rounded-lg" placeholder="Phone or Email" />
        </div>
      </div>

      <div className="pt-4 border-t border-slate-100">
        <h4 className="text-sm font-semibold text-slate-800 mb-4">Ward Designation & Diagnosis</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Assigned Ward</label>
            <select required name="wardId" className="w-full p-2.5 border border-slate-300 rounded-lg bg-white">
              <option value="">Select Ward</option>
              {wards.map(w => <option key={w.id} value={w.id}>{w.name} ({w.capacity} Beds)</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Bed Number</label>
            <input required name="bedNumber" type="text" className="w-full p-2.5 border border-slate-300 rounded-lg" placeholder="e.g. 101-A" />
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1">Primary Diagnosis</label>
            <textarea required name="diagnosis" className="w-full p-2.5 border border-slate-300 rounded-lg" rows={3} placeholder="Initial assessment notes..."></textarea>
          </div>
        </div>
      </div>

      <div className="pt-4 flex justify-end">
        <button disabled={loading} type="submit" className="bg-orange-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-orange-700 transition disabled:opacity-50">
          {loading ? "Registering..." : "Submit Admission Intake"}
        </button>
      </div>
    </form>
  );
}
