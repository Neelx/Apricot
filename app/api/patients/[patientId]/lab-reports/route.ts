import { Role } from "@prisma/client";
import { NextResponse } from "next/server";
import { canAccessPatient } from "@/lib/access";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { publishEvent } from "@/lib/events";
import { labReportCreateSchema } from "@/lib/validators";

type Params = {
  params: Promise<{ patientId: string }>;
};

export async function POST(request: Request, { params }: Params) {
  try {
    const { patientId } = await params;
    const parsed = labReportCreateSchema.safeParse(await request.json());

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          issues: parsed.error.issues,
        },
        { status: 400 },
      );
    }

    const user = await requireUser();

    if (user.role !== Role.NURSE && user.role !== Role.ADMIN) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const allowed = await canAccessPatient(user, patientId);
    if (!allowed) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const labReport = await db.labReport.create({
      data: {
        patientId,
        loggedById: user.id,
        observedAt: new Date(parsed.data.observedAt),
        reportType: parsed.data.reportType,
        details: parsed.data.details,
      },
    });

    await db.auditLog.create({
      data: {
        actorId: user.id,
        action: "lab_report.create",
        entityType: "LabReport",
        entityId: labReport.id,
        metadata: {
          patientId,
          observedAt: labReport.observedAt.toISOString(),
        },
      },
    });

    publishEvent({ type: "lab_report.created", patientId, at: new Date().toISOString() });
    
    return NextResponse.json({ labReport }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create lab report" },
      { status: 400 },
    );
  }
}
