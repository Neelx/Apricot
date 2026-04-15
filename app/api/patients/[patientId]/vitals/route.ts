import { Role } from "@prisma/client";
import { NextResponse } from "next/server";
import { canAccessPatient } from "@/lib/access";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { publishEvent } from "@/lib/events";
import { vitalCreateSchema } from "@/lib/validators";

type Params = {
  params: Promise<{ patientId: string }>;
};

export async function POST(request: Request, { params }: Params) {
  try {
    const { patientId } = await params;
    const parsed = vitalCreateSchema.safeParse(await request.json());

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

    const vital = await db.vitalEntry.create({
      data: {
        patientId,
        createdById: user.id,
        observedAt: new Date(parsed.data.observedAt),
        temperatureC: parsed.data.temperatureC,
        heartRateBpm: parsed.data.heartRateBpm,
        bpSystolicMmHg: parsed.data.bpSystolicMmHg,
        bpDiastolicMmHg: parsed.data.bpDiastolicMmHg,
        spo2Percent: parsed.data.spo2Percent,
        respiratoryRate: parsed.data.respiratoryRate,
        feedIntakeMl: parsed.data.feedIntakeMl,
        feedDescription: parsed.data.feedDescription,
        urineOutputMl: parsed.data.urineOutputMl,
        medicationToOrder: parsed.data.medicationToOrder,
        notes: parsed.data.notes,
        overrideReason: parsed.data.overrideReason,
      },
    });

    await db.auditLog.create({
      data: {
        actorId: user.id,
        action: "vital.create",
        entityType: "VitalEntry",
        entityId: vital.id,
        metadata: {
          patientId,
          observedAt: vital.observedAt.toISOString(),
        },
      },
    });

    publishEvent({ type: "vital.created", patientId, at: new Date().toISOString() });

    return NextResponse.json({ vital }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create vital" },
      { status: 400 },
    );
  }
}
