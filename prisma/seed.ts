import { PrismaClient, Role, DutyStatus } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Cleaning up existing database...");
  await prisma.vitalEntry.deleteMany();
  await prisma.careActivity.deleteMany();
  await prisma.recoveryMilestone.deleteMany();
  await prisma.patientAssignment.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.user.deleteMany();
  await prisma.patient.deleteMany();
  await prisma.ward.deleteMany();

  console.log("Creating test accounts...");

  // 1. Admin
  await prisma.user.create({
    data: {
      name: "Admin User",
      email: "admin@test.com",
      passwordHash: "password", // Plaintext for testing
      role: Role.ADMIN,
    },
  });

  // 2. Nurse
  const nurse = await prisma.user.create({
    data: {
      name: "Nurse User",
      email: "nurse@test.com",
      passwordHash: "password",
      role: Role.NURSE,
      dutyStatus: DutyStatus.ON_DUTY,
    },
  });

  // 3. Ward & Patient Profile
  const ward = await prisma.ward.create({
    data: {
      name: "General Rehab Ward",
      capacity: 10,
    },
  });

  const patientProfile = await prisma.patient.create({
    data: {
      medicalRecordNo: "MRN-1001",
      fullName: "Patient User",
      dateOfBirth: new Date("1980-01-01"),
      ward: { connect: { id: ward.id } },
      bedNumber: "A1",
      admissionDate: new Date(),
      diagnosis: "Post-op rehabilitation",
    },
  });

  // 4. Patient Login
  await prisma.user.create({
    data: {
      name: "Patient User",
      email: "patient@test.com",
      passwordHash: "password",
      role: Role.PATIENT,
      patientProfileId: patientProfile.id,
    },
  });

  // 5. Assign Nurse to Patient
  await prisma.patientAssignment.create({
    data: {
      nurseId: nurse.id,
      patientId: patientProfile.id,
      active: true,
    },
  });

  console.log("✅ Database seeded successfully!");
  console.log("----------------------------------");
  console.log("Test Accounts (Password for all: `password`):");
  console.log("🧑‍💼 Admin:   admin@test.com");
  console.log("👩‍⚕️ Nurse:   nurse@test.com");
  console.log("🤕 Patient: patient@test.com");
  console.log("----------------------------------");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
