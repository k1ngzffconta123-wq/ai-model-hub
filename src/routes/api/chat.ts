import { createFileRoute } from "@tanstack/react-router";
import { buildProviderPayload, chatRequestSchema } from "@/lib/chat-contract";

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { authenticateChatRequest } = await import("@/lib/chat-auth.server");
        const userId = await authenticateChatRequest(request);
        if (!userId) {
          return Response.json({ error: { message: "Entre com Google para usar o chat." } }, { status: 401 });
        }

        let input;
        try {
          input = chatRequestSchema.parse(await request.json());
        } catch {
          return Response.json({ error: { message: "A mensagem enviada não é válida." } }, { status: 400 });
        }

        const lovableKey = process.env["LOVABLE_API_KEY"];
        const connectionKey = process.env["UDC_MILIONSEEK_API_KEY"];
        if (!lovableKey || !connectionKey) {
          return Response.json({ error: { message: "A conexão de IA ainda não está disponível." } }, { status: 503 });
        }

        const response = await fetch("https://connector-gateway.lovable.dev/udc_milionseek/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${lovableKey}`,
            "X-Connection-Api-Key": connectionKey,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(buildProviderPayload(input)),
        });

        if (!response.ok) {
          const providerBody = await response.text();
          console.error(`Falha da API de IA [${response.status}]: ${providerBody}`);
          let message = `A API de IA respondeu com status ${response.status}.`;
          try {
            const parsed = JSON.parse(providerBody) as { error?: { message?: string } | string };
            const providerMessage = typeof parsed.error === "string" ? parsed.error : parsed.error?.message;
            if (providerMessage) message = providerMessage;
          } catch {
            if (providerBody) message = providerBody.slice(0, 500);
          }
          return Response.json({ error: { message }, provider: providerBody.slice(0, 1000) }, { status: response.status });
        }

        const result = await response.json() as {
          choices?: { message?: { content?: string } }[];
          usage?: unknown;
          model?: string;
        };
        const reply = result.choices?.[0]?.message?.content;
        if (!reply) {
          return Response.json({ error: { message: "A API respondeu sem texto." } }, { status: 502 });
        }
        return Response.json({
          reply,
          usage: result.usage,
          providerModel: result.model,
          selectedModel: input.model,
          steps: [{ title: "Modelo conectado", text: "Resposta gerada pela API 100MilionSeek." }],
        });
      },
    },
  },
});
