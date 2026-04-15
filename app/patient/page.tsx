import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import PatientDashboardView from "./client-view";

export default async function PatientDashboardPage() {
  const session = await getSession();
  
  if (!session?.userId || session.role !== 'PATIENT') redirect("/login");

  const user = await db.user.findUnique({
    where: { id: session.userId as string },
    select: { patientProfileId: true, passwordHash: true }
  });

  if (!user?.patientProfileId) {
    return (
      <div className="p-8 text-center text-slate-500 bg-white rounded-xl shadow-sm border border-slate-200 mt-10">
        <p className="font-semibold text-lg">No Profile Linked</p>
        <p className="mt-2">There is no patient profile currently linked to your account. Please contact administration.</p>
      </div>
    );
  }

  const patient = await db.patient.findUnique({
    where: { id: user.patientProfileId },
    include: {
      ward: true,
      vitals: { orderBy: { observedAt: "desc" }, take: 100 },
      labReports: { orderBy: { observedAt: "desc" }, take: 100 },
      careActivities: { orderBy: { observedAt: "desc" }, take: 100 },
      milestones: { orderBy: { createdAt: "desc" } }
    }
  });

  if (!patient) {
    return (
      <div className="p-8 text-center text-slate-500 bg-white rounded-xl shadow-sm border border-slate-200 mt-10">
        Patient record not found in the database.
      </div>
    );
  }

  return <PatientDashboardView patient={patient} isDefaultPassword={user.passwordHash === 'password'} />;
}
