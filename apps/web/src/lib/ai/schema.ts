import { z } from "zod";

export const PHOTO_FLAGS = [
  "occlusion-hair",
  "occlusion-glasses",
  "occlusion-hand",
  "occlusion-facial-hair",
  "heavy-makeup",
  "strong-side-lighting",
  "wide-angle-distortion",
  "non-neutral-expression",
  "head-turned",
  "head-tilted-up-or-down",
  "low-resolution",
  "heavy-filter-or-beautify",
] as const;

// Models overshoot length limits and invent flag names; trim rather than throw
// away an otherwise valid (and already paid for) reply.
const clipped = (max: number) => z.string().transform((s) => s.slice(0, max));

export const SanityCheckSchema = z.object({
  photoQuality: z.object({
    usable: z.boolean(),
    flags: z
      .array(z.string())
      .default([])
      .transform((flags) => PHOTO_FLAGS.filter((f) => flags.includes(f))),
    notes: clipped(500).default(""),
  }),
  landmarkPlausibility: z
    .array(
      z.object({
        metric: z.string(),
        verdict: z.enum(["plausible", "suspect", "clearly-wrong"]),
        reason: clipped(300).default(""),
      }),
    )
    .default([]),
  coarseHarmony100: z.number().min(0).max(100),
  coarseTier: z.enum(["excellent", "good", "fair", "needs-work"]),
  coarseConfidence: z.enum(["low", "medium", "high"]),
  dominantImpressions: z
    .array(clipped(160))
    .default([])
    .transform((list) => list.slice(0, 5)),
});

export type SanityCheck = z.infer<typeof SanityCheckSchema>;

export type ScanConfidence = "high" | "medium" | "low";

export interface SanityAnnotation {
  check: SanityCheck;
  /** |AI estimate − geometric overall| */
  delta: number;
  confidence: ScanConfidence;
  suspectMetrics: string[];
  recommendRetake: boolean;
  model: string;
  at: number;
}

export interface DeepReport {
  text: string;
  model: string;
  at: number;
}
