import { z } from "zod";

export const vitalCreateSchema = z
  .object({
    userId: z.string().min(1),
    observedAt: z.string().datetime(),
    temperatureC: z.number().min(0).max(115).optional(),
    heartRateBpm: z.number().int().min(0).max(500).optional(),
    bpSystolicMmHg: z.number().int().min(0).max(500).optional(),
    bpDiastolicMmHg: z.number().int().min(0).max(500).optional(),
    spo2Percent: z.number().int().min(0).max(100).optional(),
    respiratoryRate: z.number().int().min(0).max(200).optional(),
    feedIntakeMl: z.number().int().min(0).max(3000).optional(),
    feedDescription: z.string().max(500).optional(),
    urineOutputMl: z.number().int().min(0).max(5000).optional(),
    medicationToOrder: z.string().max(1000).optional(),
    notes: z.string().max(1000).optional(),
    overrideReason: z.string().max(300).optional(),
  })
  .refine(
    (value) => {
      return (
        value.temperatureC !== undefined ||
        value.heartRateBpm !== undefined ||
        value.bpSystolicMmHg !== undefined ||
        value.bpDiastolicMmHg !== undefined ||
        value.spo2Percent !== undefined ||
        value.respiratoryRate !== undefined ||
        value.feedIntakeMl !== undefined ||
        value.feedDescription !== undefined ||
        value.urineOutputMl !== undefined ||
        value.medicationToOrder !== undefined
      );
    },
    {
      message: "At least one vital or intake field is required.",
      path: ["temperatureC"],
    },
  );

export const careActivityCreateSchema = z.object({
  userId: z.string().min(1),
  observedAt: z.string().datetime(),
  activity: z.string().min(2).max(120),
  details: z.string().min(2).max(1000),
  shareable: z.boolean().default(true),
});

export const milestoneCreateSchema = z.object({
  userId: z.string().min(1),
  title: z.string().min(2).max(120),
  description: z.string().min(2).max(1000),
  status: z.enum(["PENDING", "IN_PROGRESS", "DONE"]).default("PENDING"),
  shareable: z.boolean().default(true),
});

export const labReportCreateSchema = z.object({
  userId: z.string().min(1),
  observedAt: z.string().datetime(),
  reportType: z.string().min(2).max(120),
  details: z.string().min(2),
});
