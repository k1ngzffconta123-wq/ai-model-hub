import { describe, expect, it } from "vitest";
import { buildProviderPayload, chatRequestSchema, PROVIDER_MODEL } from "@/lib/chat-contract";

describe("roteamento temporário dos modelos", () => {
  it.each(["gpt-6-luna", "claude-sonnet-5-6", "gemini-3-8-flash", "auto"])(
    "usa o modelo real da API quando a interface escolhe %s",
    (selectedModel) => {
      const input = chatRequestSchema.parse({
        model: selectedModel,
        messages: [{ role: "user", content: "Olá" }],
      });
      expect(buildProviderPayload(input).model).toBe(PROVIDER_MODEL);
    },
  );

  it("inclui anexos de texto como contexto sem enviar dados binários", () => {
    const input = chatRequestSchema.parse({
      model: "qualquer-modelo-do-catalogo",
      system: "Responda em português",
      messages: [{ role: "user", content: "Resuma o arquivo" }],
      attachments: [{ name: "notas.txt", text: "Conteúdo das notas", dataUrl: "data:image/png;base64,privado" }],
    });
    const payload = buildProviderPayload(input);
    expect(payload.messages[0]?.content).toContain("Conteúdo das notas");
    expect(JSON.stringify(payload)).not.toContain("data:image");
  });
});
