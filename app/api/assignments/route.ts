import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { Role } from "@prisma/client";

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser();
    if (user.role !== Role.ADMIN) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { patientId, nurseId } = await request.json();

    if (!patientId || !nurseId) return NextResponse.json({ error: "Missing fields" }, { status: 400 });

    const assignment = await db.patientAssignment.create({
      data: {
        patientId,
        nurseId,
        active: true
      }
    });

    return NextResponse.json({ success: true, assignment });
  } catch (error) {
    return NextResponse.json({ error: "Internal Error" }, { status: 500 });
  }
}
