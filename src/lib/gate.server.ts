import { useSession, getRequestHeader } from "@tanstack/react-start/server";
import { createHash, timingSafeEqual } from "node:crypto";

type GateSession = { passwordHash?: string };
export const MIN_PASSWORD_LENGTH = 12;

// Built per call: env is injected per request. The preview iframe drops Lax cookies,
// and Safari drops None cookies unless they are partitioned.
function sessionConfig() {
  const password = process.env["SESSION_SECRET"];
  if (!password) throw new Error("Sessão indisponível");
  return {
    password,
    name: "firework-unlock",
    maxAge: 60 * 60 * 24 * 30,
    cookie: { httpOnly: true, secure: true, sameSite: "none" as const, partitioned: true, path: "/" },
  };
}

function sha256(value: string) {
  return createHash("sha256").update(value, "utf8").digest();
}

/** Null keeps the app locked: the password is missing or too short to resist guessing. */
export function expectedPasswordHash(password: string | undefined): Buffer | null {
  return password && password.length >= MIN_PASSWORD_LENGTH ? sha256(password) : null;
}

export function passwordMatches(typed: string, expected: Buffer): boolean {
  return timingSafeEqual(sha256(typed), expected);
}

export async function isUnlocked(): Promise<boolean> {
  const expected = expectedPasswordHash(process.env["SITE_PASSWORD"]);
  if (!expected) return false;
  const session = await useSession<GateSession>(sessionConfig());
  return session.data.passwordHash === expected.toString("hex");
}

export type UnlockResult = { ok: true } | { ok: false; message: string };

export async function unlock(typed: string): Promise<UnlockResult> {
  const expected = expectedPasswordHash(process.env["SITE_PASSWORD"]);
  if (!expected) return { ok: false, message: "A senha do Firework ainda não foi definida ou tem menos de 12 caracteres." };
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const address = getRequestHeader("cf-connecting-ip") ?? "none";
  const addressKey = `shared:firework:${address}`;
  const sharedKey = "shared:firework";
  const blocked = { ok: false as const, message: "Muitas tentativas. Aguarde alguns minutos e tente de novo." };
  const first = await supabaseAdmin.rpc("take_sign_in_attempt", { _key: addressKey, _limit: 30, _window: "15 minutes" });
  if (first.error || first.data !== true) return blocked;
  const second = await supabaseAdmin.rpc("take_sign_in_attempt", { _key: sharedKey, _limit: 3000, _window: "1 hour" });
  if (second.error || second.data !== true) return blocked;
  if (!passwordMatches(typed, expected)) return { ok: false, message: "Senha incorreta." };
  await supabaseAdmin.from("sign_in_attempts").delete().eq("key", addressKey);
  await supabaseAdmin.rpc("return_sign_in_attempt", { _key: sharedKey });
  const session = await useSession<GateSession>(sessionConfig());
  await session.update({ passwordHash: expected.toString("hex") });
  return { ok: true };
}

export async function lock(): Promise<void> {
  const session = await useSession<GateSession>(sessionConfig());
  await session.clear();
}
