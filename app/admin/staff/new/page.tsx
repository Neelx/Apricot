import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import OnboardForm from "../onboard-form";
import Link from "next/link";

export default async function NewStaffPage() {
  const session = await getSession();
  if (!session?.userId) redirect("/login");

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/staff" className="text-slate-500 hover:text-slate-800 transition">
          ← Back to Staff Directory
        </Link>
        <h2 className="text-2xl font-bold text-slate-800">Onboard New Staff</h2>
      </div>

      <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
        <OnboardForm />
      </div>
    </div>
  );
}
