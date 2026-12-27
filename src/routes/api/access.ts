import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
export const Route = createFileRoute("/api/access")({ server: { handlers: {
  POST: async ({ request }) => {
    const { authenticatedClient } = await import("@/lib/chat-auth.server");
    const auth = await authenticatedClient(request);
    if (!auth) return Response.json({ error: "Entre com seu e-mail." }, { status: 401 });
    const session = z.uuid().safeParse(auth.sessionId);
    // Some valid preview sessions omit session_id; derive a non-reversible identifier without storing the bearer.
    const digest = session.success ? null : await crypto.subtle.digest("SHA-256",new TextEncoder().encode(request.headers.get("authorization") ?? ""));
    const hex = digest ? Array.from(new Uint8Array(digest), byte=>byte.toString(16).padStart(2,"0")).join("") : "";
    const sessionId = session.success ? session.data : `${hex.slice(0,8)}-${hex.slice(8,12)}-${hex.slice(12,16)}-${hex.slice(16,20)}-${hex.slice(20,32)}`;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    // Only the trusted edge header; never accept an IP supplied in the request body.
    const ip = request.headers.get("cf-connecting-ip");
    const result = await supabaseAdmin.from("login_events").upsert({
      user_id: auth.user.id, session_id: sessionId,
      ip_address: ip?.slice(0, 80) ?? null, user_agent: request.headers.get("user-agent")?.slice(0, 500) ?? null,
    }, { onConflict: "user_id,session_id", ignoreDuplicates: true });
    return result.error ? Response.json({ error: "Não foi possível registrar o acesso." }, { status: 503 }) : Response.json({ ok: true });
  },
} } });
