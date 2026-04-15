import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import NursePatientView from "./client-view";

export default async function PatientDetailPage({ params }: { params: Promise<{ patientId: string }> }) {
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

  return <NursePatientView patientId={patientId} initialData={patient} />;
}
