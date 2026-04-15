import { Role, User } from "@prisma/client";
import { db } from "@/lib/db";

export async function canAccessPatient(user: User, patientId: string) {
  if (user.role === Role.ADMIN) {
    return true;
  }

  if (user.role === Role.PATIENT) {
    return user.patientProfileId === patientId;
  }

  if (user.role === Role.NURSE) {
    const assignment = await db.patientAssignment.findFirst({
      where: {
        patientId,
        nurseId: user.id,
        active: true,
      },
      select: { id: true },
    });

    return Boolean(assignment);
  }

  return false;
}

export async function getPatientScopeWhere(user: User) {
  if (user.role === Role.ADMIN) {
    return {};
  }

  if (user.role === Role.PATIENT) {
    return {
      id: user.patientProfileId ?? "",
    };
  }

  return {
    assignments: {
      some: {
        nurseId: user.id,
        active: true,
      },
    },
  };
}
