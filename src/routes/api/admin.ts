import { createFileRoute } from "@tanstack/react-router";
import { adminActionSchema } from "@/lib/firework-contract";
import { z } from "zod";

async function check(request: Request) {
  const { authenticatedClient } = await import("@/lib/chat-auth.server");
  const auth = await authenticatedClient(request);
  if (!auth) return null;
  const role = await auth.client.rpc("has_role", { _user_id: auth.user.id, _role: "admin" });
  return !role.error && role.data ? auth : null;
}
const noStore = { "Cache-Control": "private, no-store" };
export const Route = createFileRoute("/api/admin")({ server: { handlers: {
  GET: async ({ request }) => {
    const auth = await check(request);
    if (!auth) return Response.json({ error: "Acesso restrito à administração. Entre com a conta autorizada." }, { status: 403, headers: noStore });
    const url = new URL(request.url);
    const page = Math.max(0, Math.min(100_000, Number(url.searchParams.get("page")) || 0));
    const from = Math.floor(page) * 25;
    const scope = url.searchParams.get("scope") ?? "users";
    const target = url.searchParams.get("target");
    if (target && !z.uuid().safeParse(target).success) return Response.json({ error: "Identificador inválido." }, { status: 400 });
    const db = auth.client;
    if (scope === "users") {
      const profiles = await db.from("profiles").select("id,display_name,created_at", { count: "exact" }).order("created_at", { ascending: false }).order("id").range(from,from+24);
      if (profiles.error) return Response.json({ error: "Não foi possível carregar usuários." }, { status: 503 });
      const ids = profiles.data.map(p => p.id);
      const [contacts, plans, totals, instructions] = await Promise.all([
        db.from("user_contacts").select("user_id,email").in("user_id", ids),
        db.from("user_subscriptions").select("user_id,plan_id").in("user_id", ids),
        db.rpc("firework_usage_totals").in("user_id", ids),
        db.from("global_instructions").select("content").eq("id",1).single(),
      ]);
      if (contacts.error || plans.error || totals.error || instructions.error) return Response.json({ error: "Não foi possível carregar os dados administrativos." }, { status: 503 });
      return Response.json({ rows: profiles.data.map(p => ({ ...p, email: contacts.data.find(c=>c.user_id===p.id)?.email ?? "", plan: plans.data.find(c=>c.user_id===p.id)?.plan_id ?? "free", usage: totals.data.find(t=>t.user_id===p.id) ?? { requests:0,input_tokens:0,output_tokens:0 } })), count: profiles.count, instructions: instructions.data.content }, { headers: noStore });
    }
    if (scope === "messages" && target) {
      const [messages, replies] = await Promise.all([
        db.from("messages").select("id,role,content,position,model_name", {count:"exact"}).eq("conversation_id",target).order("position").order("id").range(from,from+24),
        db.from("admin_replies").select("id,content,created_at", {count:"exact"}).eq("conversation_id",target).order("created_at").order("id").range(from,from+24),
      ]);
      if (messages.error || replies.error) return Response.json({error:"Não foi possível abrir o chat."},{status:503});
      return Response.json({rows:messages.data,replies:replies.data,count:Math.max(messages.count??0,replies.count??0)},{headers:noStore});
    }
    if (scope === "audit") {
      const result = await db.from("admin_audit").select("*",{count:"exact"}).order("created_at",{ascending:false}).order("id").range(from,from+24);
      return result.error ? Response.json({error:"Não foi possível carregar auditoria."},{status:503}) : Response.json({rows:result.data,count:result.count},{headers:noStore});
    }
    const table = scope === "chats" ? "conversations" : scope === "agents" ? "agents" : scope === "logins" ? "login_events" : scope === "usage" ? "ai_requests" : null;
    if (!table) return Response.json({error:"Consulta inválida."},{status:400});
    let query = db.from(table).select("*", {count:"exact"}).order("created_at",{ascending:false}).order("id");
    if (target) query = query.eq("user_id",target);
    const result = await query.range(from,from+24);
    return result.error ? Response.json({error:"Não foi possível carregar os registros."},{status:503}) : Response.json({rows:result.data,count:result.count},{headers:noStore});
  },
  POST: async ({ request }) => {
    const auth = await check(request);
    if (!auth) return Response.json({error:"Acesso restrito à administração."},{status:403,headers:noStore});
    let input;
    try { input = adminActionSchema.parse(await request.json()); } catch { return Response.json({error:"Ação ou dados inválidos."},{status:400}); }
    const result = await auth.client.rpc("firework_admin_action",{action_name:input.action, value:input.value, ...("target" in input ? {target:input.target} : {})});
    return result.error ? Response.json({error:"Não foi possível salvar a alteração."},{status:400}) : Response.json({ok:true},{headers:noStore});
  },
} } });
