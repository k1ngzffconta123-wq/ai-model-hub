import { z } from "zod";
export const adminActionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("plan"), target: z.uuid(), value: z.enum(["free", "plus", "premium"]) }),
  z.object({ action: z.literal("instructions"), value: z.string().max(20_000) }),
  z.object({ action: z.literal("reply"), target: z.uuid(), value: z.string().trim().min(1).max(20_000) }),
]);
export function modeAllowed(plan: string, mode: string): boolean {
  if (["fast", "build"].includes(mode)) return true;
  if (["auto", "expert"].includes(mode)) return plan === "plus" || plan === "premium";
  return mode === "heavy" && plan === "premium";
}
export function withGlobalInstructions(system: string, global: string): string {
  return [global ? `Instruções globais do Firework:\n${global}` : "", system].filter(Boolean).join("\n\n");
}
