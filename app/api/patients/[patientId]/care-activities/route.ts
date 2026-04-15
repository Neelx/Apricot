import { Role } from "@prisma/client";
import { NextResponse } from "next/server";
import { canAccessPatient } from "@/lib/access";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { publishEvent } from "@/lib/events";
import { careActivityCreateSchema } from "@/lib/validators";

type Params = {
  params: Promise<{ patientId: string }>;
};

export async function POST(request: Request, { params }: Params) {
  try {
    const { patientId } = await params;
    const parsed = careActivityCreateSchema.safeParse(await request.json());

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

    const activity = await db.careActivity.create({
      data: {
        patientId,
        loggedById: user.id,
        observedAt: new Date(parsed.data.observedAt),
        activity: parsed.data.activity,
        details: parsed.data.details,
        shareable: parsed.data.shareable,
      },
    });

    await db.auditLog.create({
      data: {
        actorId: user.id,
        action: "activity.create",
        entityType: "CareActivity",
        entityId: activity.id,
        metadata: {
          patientId,
          activity: activity.activity,
          shareable: activity.shareable,
        },
      },
    });

    publishEvent({ type: "activity.created", patientId, at: new Date().toISOString() });

    return NextResponse.json({ activity }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create activity" },
      { status: 400 },
    );
  }
}
