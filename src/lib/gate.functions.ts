import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { isUnlocked, lock, unlock } from "./gate.server";

export const getGateStatus = createServerFn({ method: "GET" }).handler(async () => ({ unlocked: await isUnlocked() }));

export const unlockSite = createServerFn({ method: "POST" })
  .inputValidator((data) => z.object({ password: z.string().max(200) }).parse(data))
  .handler(async ({ data }) => unlock(data.password));

export const lockSite = createServerFn({ method: "POST" }).handler(async () => {
  await lock();
  return { ok: true as const };
});
