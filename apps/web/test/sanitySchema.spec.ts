import { describe, expect, it } from "vitest";
import { SanityCheckSchema } from "../src/lib/ai/schema";

describe("SanityCheckSchema", () => {
  it("drops unknown flags and trims overlong fields instead of rejecting", () => {
    const check = SanityCheckSchema.parse({
      photoQuality: { usable: true, flags: ["glasses", "head-turned"], notes: "n".repeat(900) },
      landmarkPlausibility: [{ metric: "fwhr", verdict: "plausible", reason: "r".repeat(900) }],
      coarseHarmony100: 70,
      coarseTier: "good",
      coarseConfidence: "medium",
      dominantImpressions: Array.from({ length: 8 }, () => "i".repeat(300)),
    });
    expect(check.photoQuality.flags).toEqual(["head-turned"]);
    expect(check.photoQuality.notes).toHaveLength(500);
    expect(check.landmarkPlausibility[0]!.reason).toHaveLength(300);
    expect(check.dominantImpressions).toHaveLength(5);
    expect(check.dominantImpressions[0]).toHaveLength(160);
  });
});
