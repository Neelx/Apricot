"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function OnboardForm() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleOnboard = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());

    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) throw new Error("Validation Error or DB Error");

      (e.target as HTMLFormElement).reset();
      alert("Staff Member Onboarded successfully!");
      router.refresh();
      router.push("/admin/staff");
    } catch {
      alert("Failed to onboard staff.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleOnboard} className="space-y-6 w-full max-w-3xl">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
          <input required name="name" type="text" className="w-full p-2.5 border border-slate-300 rounded-lg" placeholder="Jane Doe" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
          <input required name="email" type="email" className="w-full p-2.5 border border-slate-300 rounded-lg" placeholder="jane@example.com" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Temporary Password</label>
          <input required name="password" type="password" className="w-full p-2.5 border border-slate-300 rounded-lg" placeholder="Enter temporary password" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
          <select required name="role" className="w-full p-2.5 border border-slate-300 rounded-lg bg-white">
            <option value="NURSE">Nurse</option>
            <option value="ADMIN">Admin</option>
          </select>
        </div>
      </div>

      <div className="pt-4 flex justify-end">
        <button disabled={loading} type="submit" className="bg-orange-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-orange-700 transition disabled:opacity-50">
          {loading ? "Onboarding..." : "Add Staff Member"}
        </button>
      </div>
    </form>
  );
}
