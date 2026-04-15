import { Role } from "@prisma/client";
import { NextResponse } from "next/server";
import { canAccessPatient } from "@/lib/access";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { publishEvent } from "@/lib/events";
import { milestoneCreateSchema } from "@/lib/validators";

type Params = {
  params: Promise<{ patientId: string }>;
};

export async function POST(request: Request, { params }: Params) {
  try {
    const { patientId } = await params;
    const parsed = milestoneCreateSchema.safeParse(await request.json());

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

    if (user.role !== Role.ADMIN) {
      return NextResponse.json({ error: "Only admins can create milestones" }, { status: 403 });
    }

    const allowed = await canAccessPatient(user, patientId);
    if (!allowed) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const milestone = await db.recoveryMilestone.create({
      data: {
        patientId,
        loggedById: user.id,
        title: parsed.data.title,
        description: parsed.data.description,
        status: parsed.data.status,
        shareable: parsed.data.shareable,
      },
    });

    await db.auditLog.create({
      data: {
        actorId: user.id,
        action: "milestone.create",
        entityType: "RecoveryMilestone",
        entityId: milestone.id,
        metadata: {
          patientId,
          status: milestone.status,
        },
      },
    });

    publishEvent({ type: "milestone.created", patientId, at: new Date().toISOString() });

    return NextResponse.json({ milestone }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create milestone" },
      { status: 400 },
    );
  }
}
