import { createServerFn } from "@tanstack/react-start";
import { adhesionSchema, type AdhesionResult } from "@/lib/adhesion/schema";

/** Public: a visitor accepts the adhesion term for an active plan. Validated and rate limited on the server. */
export const submitAdhesion = createServerFn({ method: "POST" })
  .inputValidator((data) => adhesionSchema.parse(data))
  .handler(async ({ data }): Promise<AdhesionResult> => {
    const { recordAdhesion } = await import("@/lib/adhesion/adhesion.server");
    return recordAdhesion(data);
  });
