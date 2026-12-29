// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
vi.mock("@tanstack/react-start/server", () => ({ useSession: vi.fn(), getRequestHeader: vi.fn() }));
import { expectedPasswordHash, passwordMatches } from "@/lib/gate.server";

describe("senha única do Firework", () => {
  it("mantém bloqueado sem senha ou com senha menor que 12 caracteres", () => {
    expect(expectedPasswordHash(undefined)).toBeNull();
    expect(expectedPasswordHash("curta123")).toBeNull();
  });
  it("aceita só a senha exata", () => {
    const expected = expectedPasswordHash("senha-combinada-1");
    if (!expected) throw new Error("senha válida recusada");
    expect(passwordMatches("senha-combinada-1", expected)).toBe(true);
    expect(passwordMatches("senha-combinada-2", expected)).toBe(false);
    expect(passwordMatches("", expected)).toBe(false);
  });
});
