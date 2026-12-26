import { describe, expect, it } from "vitest";
import { adminActionSchema, modeAllowed, withGlobalInstructions } from "@/lib/firework-contract";
describe("regras administrativas",()=>{
  it("não permite plano fora do catálogo",()=>{expect(adminActionSchema.safeParse({action:"plan",target:"00000000-0000-4000-8000-000000000001",value:"admin"}).success).toBe(false);});
  it("não permite resposta administrativa vazia",()=>{expect(adminActionSchema.safeParse({action:"reply",target:"00000000-0000-4000-8000-000000000001",value:"  "}).success).toBe(false);});
  it("aplica as instruções globais e preserva as do agente",()=>{expect(withGlobalInstructions("Seja um editor","Responda em português")).toBe("Instruções globais do Firework:\nResponda em português\n\nSeja um editor");});
  it("bloqueia Heavy no gratuito e libera no Premium",()=>{expect(modeAllowed("free","heavy")).toBe(false);expect(modeAllowed("premium","heavy")).toBe(true);});
  it("libera Expert no Plus, sem liberar Heavy",()=>{expect(modeAllowed("plus","expert")).toBe(true);expect(modeAllowed("plus","heavy")).toBe(false);});
});
