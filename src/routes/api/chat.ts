import { createFileRoute } from "@tanstack/react-router";
import { buildProviderPayload, chatRequestSchema, PROVIDER_MODEL } from "@/lib/chat-contract";
import { modeAllowed, withGlobalInstructions } from "@/lib/firework-contract";

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { isUnlocked } = await import("@/lib/gate.server");
        if (!(await isUnlocked())) {
          return Response.json({ error: { message: "Digite a senha do Firework para usar o chat." } }, { status: 401, headers: { "Cache-Control": "no-store" } });
        }
        // An account is optional behind the shared password; it only attributes usage and plan.
        const { authenticatedClient } = await import("@/lib/chat-auth.server");
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const auth = await authenticatedClient(request);

        let input;
        try {
          input = chatRequestSchema.parse(await request.json());
        } catch {
          return Response.json({ error: { message: "A mensagem enviada não é válida." } }, { status: 400 });
        }

        const [subscription, instructions] = await Promise.all([
          auth ? auth.client.from("user_subscriptions").select("plan_id").eq("user_id", auth.user.id).maybeSingle() : { data: { plan_id: "premium" }, error: null },
          supabaseAdmin.from("global_instructions").select("content").eq("id", 1).single(),
        ]);
        if (subscription.error || instructions.error) return Response.json({ error: { message: "Não foi possível verificar as configurações. Tente novamente." } }, { status: 503 });
        if (!modeAllowed(subscription.data?.plan_id ?? "free", input.mode)) return Response.json({ error: { message: "Este modo não está incluído no seu plano." } }, { status: 403 });
        input.system = withGlobalInstructions(input.system, instructions.data.content);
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
          usage?: { prompt_tokens?: number; completion_tokens?: number; input_tokens?: number; output_tokens?: number };
          model?: string;
        };
        const reply = result.choices?.[0]?.message?.content;
        if (!reply) {
          return Response.json({ error: { message: "A API respondeu sem texto." } }, { status: 502 });
        }
        const usage = result.usage;
        const recorded = await supabaseAdmin.from("ai_requests").insert({
          user_id: auth?.user.id ?? null, selected_model: input.modelName ?? input.model,
          provider_model: result.model ?? PROVIDER_MODEL,
          input_tokens: Math.max(0, Math.round(usage?.prompt_tokens ?? usage?.input_tokens ?? 0)),
          output_tokens: Math.max(0, Math.round(usage?.completion_tokens ?? usage?.output_tokens ?? 0)),
        });
        if (recorded.error) return Response.json({ error: { message: "A resposta foi gerada, mas o registro de consumo falhou. Tente novamente." } }, { status: 503 });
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
