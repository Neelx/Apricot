import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import IntakeForm from "../intake-form";
import Link from "next/link";

export default async function NewAdmissionPage() {
  const session = await getSession();
  if (!session?.userId) redirect("/login");

  const wards = await db.ward.findMany();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/patients" className="text-slate-500 hover:text-slate-800 transition">
          ← Back to Patients
        </Link>
        <h2 className="text-2xl font-bold text-slate-800">New Patient Admission</h2>
      </div>

      <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
        <IntakeForm wards={wards} />
      </div>
    </div>
  );
}
