import { NextRequest, NextResponse } from "next/server";
import { canAccessPatient } from "@/lib/access";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";

type Params = {
  params: Promise<{ patientId: string }>;
};

export async function GET(request: NextRequest, { params }: Params) {
  try {
    const { patientId } = await params;
    const user = await requireUser();
    const allowed = await canAccessPatient(user, patientId);

    if (!allowed) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const patient = await db.patient.findUnique({
      where: { id: patientId },
      select: {
        id: true,
        fullName: true,
        bedNumber: true,
        wardId: true,
        medicalRecordNo: true,
      },
    });

    if (!patient) {
      return NextResponse.json({ error: "Patient not found" }, { status: 404 });
    }

        const [vitals, activities, milestones, labReports] = await Promise.all([
      db.vitalEntry.findMany({
        where: { patientId },
        orderBy: { observedAt: "desc" },
        take: 30,
        include: {
          createdBy: { select: { name: true, role: true } },
        },
      }),
      db.careActivity.findMany({
        where: {
          patientId,
          ...(user.role === "PATIENT" ? { shareable: true } : {}),
        },
        orderBy: { observedAt: "desc" },
        take: 30,
        include: {
          loggedBy: { select: { name: true, role: true } },
        },
      }),
      db.recoveryMilestone.findMany({
        where: {
          patientId,
          ...(user.role === "PATIENT" ? { shareable: true } : {}),
        },
        orderBy: { createdAt: "desc" },
        take: 20,
        include: {
          loggedBy: { select: { name: true, role: true } },
        },
      }),
      db.labReport.findMany({
        where: { patientId },
        orderBy: { observedAt: "desc" },
        take: 30,
        include: {
          loggedBy: { select: { name: true, role: true } },
        },
      }),
    ]);

    return NextResponse.json({ patient, vitals, activities, milestones, labReports });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch timeline" },
      { status: 401 },
    );
  }
}
