import { z } from "zod";

export const loginSchema = z.object({
  name: z.string().trim().min(2).max(80),
  matricule: z.string().trim().min(4).max(64),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  matricule: z.string().trim().min(4).max(64),
});

export const contentSchema = z.object({
  type: z.enum(["ANNOUNCEMENT", "EVENT", "INTERNSHIP"]),
  title: z.string().trim().min(3).max(160),
  summary: z.string().trim().max(400).optional().nullable(),
  body: z.string().trim().max(20000).optional().nullable(),
  category: z.string().trim().max(80).optional().nullable(),
  domain: z.string().trim().max(80).optional().nullable(),
  companyName: z.string().trim().max(120).optional().nullable(),
  location: z.string().trim().max(160).optional().nullable(),
  duration: z.string().trim().max(80).optional().nullable(),
  contact: z.string().trim().max(160).optional().nullable(),
  startAt: z.string().datetime().optional().nullable(),
  endAt: z.string().datetime().optional().nullable(),
  deadlineAt: z.string().datetime().optional().nullable(),
  expiresAt: z.string().datetime().optional().nullable(),
  pinned: z.boolean().optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type ContentInput = z.infer<typeof contentSchema>;
