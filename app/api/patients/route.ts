import { NextRequest, NextResponse } from "next/server";
import { getPatientScopeWhere } from "@/lib/access";
import { requireUser, hasRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";
import { Prisma, Role } from "@prisma/client";

export async function GET(request: NextRequest) {
  try {
    const user = await requireUser();
    const where = await getPatientScopeWhere(user);

    const patients = await db.patient.findMany({
      where,
      orderBy: { fullName: "asc" },
      include: {
        vitals: {
          take: 1,
          orderBy: { observedAt: "desc" },
          select: {
            observedAt: true,
            heartRateBpm: true,
            temperatureC: true,
            spo2Percent: true,
          },
        },
      },
    });

    return NextResponse.json({
      patients: patients.map((patient) => ({
        id: patient.id,
        medicalRecordNo: patient.medicalRecordNo,
        fullName: patient.fullName,
        bedNumber: patient.bedNumber,
        wardId: patient.wardId,
        diagnosis: patient.diagnosis,
        latestVital: patient.vitals[0] ?? null,
      })),
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch patients" },
      { status: 401 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser();
    if (!hasRole(user, [Role.ADMIN, Role.NURSE])) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const json = await request.json();
    
    // Convert string to Date
    if (json.dateOfBirth) {
      json.dateOfBirth = new Date(json.dateOfBirth).toISOString();
    }

    const parsed = z.object({
      medicalRecordNo: z.string().min(1),
      fullName: z.string().min(1),
      dateOfBirth: z.string(),
      bedNumber: z.string().min(1),
      wardId: z.string().optional(),
      diagnosis: z.string().optional(),
      contactInfo: z.string().optional(),
    }).safeParse(json);

    if (!parsed.success) {
      return NextResponse.json({ error: "Bad request", issues: parsed.error.issues }, { status: 400 });
    }

    const medicalRecordNo = parsed.data.medicalRecordNo.trim();
    const existingPatient = await db.patient.findUnique({
      where: { medicalRecordNo },
      select: { id: true },
    });

    if (existingPatient) {
      return NextResponse.json(
        { error: `A patient with MRN ${medicalRecordNo} already exists.` },
        { status: 409 },
      );
    }

    const patient = await db.patient.create({
      data: {
        medicalRecordNo,
        fullName: parsed.data.fullName,
        dateOfBirth: new Date(parsed.data.dateOfBirth),
        bedNumber: parsed.data.bedNumber,
        wardId: parsed.data.wardId,
        diagnosis: parsed.data.diagnosis,
        contactInfo: parsed.data.contactInfo,
      }
    });

    // Automatically create a Patient User Account for the portal
    const cleanMRN = medicalRecordNo.toLowerCase().replace(/\s+/g, '-');
    const generatedEmail = `${cleanMRN}@rehab.test`;
    await db.user.create({
      data: {
        name: parsed.data.fullName,
        email: generatedEmail,
        passwordHash: "password", // Temporary password for the portal
        role: "PATIENT",
        patientProfileId: patient.id,
      }
    });

    return NextResponse.json({ patient, portalEmail: generatedEmail });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json(
        { error: "That MRN already exists. Please use a different medical record number." },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Server error" },
      { status: 500 },
    );
  }
}
