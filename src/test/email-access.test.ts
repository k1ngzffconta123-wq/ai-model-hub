import { describe, expect, it, vi } from "vitest";
import type { CloudBridge } from "@/lib/legacy-types";

const { signInWithOtp } = vi.hoisted(() => ({
  signInWithOtp: vi.fn().mockResolvedValue({ error: null }),
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: { signInWithOtp } },
}));
import "@/lib/cloud-bridge";

describe("destino do acesso por e-mail", () => {
  it("usa o Site URL publicado do Cloud Auth sem substituir pelo preview", async () => {
    const bridge = (window as Window & { assistentCloud?: CloudBridge }).assistentCloud;
    if (!bridge) throw new Error("Cloud bridge não inicializado");
    expect(await bridge.sendEmailOtp("teste@example.com")).toBeNull();
    expect(signInWithOtp).toHaveBeenCalledWith({
      email: "teste@example.com",
      options: { shouldCreateUser: true },
    });
  });
});