import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import type {
  CloudBridge,
  LegacyAgent,
  LegacyChat,
  LegacyProject,
  LegacySettings,
  LegacyState,
  LegacyUsage,
  LegacyUser,
} from "./legacy-types";

type RecordValue = { [key: string]: Json | undefined };

function asRecord(value: Json | undefined): RecordValue {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

function iso(timestamp: number | undefined): string {
  return new Date(timestamp && Number.isFinite(timestamp) ? timestamp : Date.now()).toISOString();
}

function time(value: string): number {
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : Date.now();
}

function userProfile(user: { email?: string; user_metadata?: unknown }, name?: string | null, avatar?: string | null): LegacyUser {
  const metadata = asRecord(user.user_metadata as Json);
  const metadataName = metadata["full_name"] ?? metadata["name"];
  const metadataAvatar = metadata["avatar_url"] ?? metadata["picture"];
  const email = user.email ?? "";
  const fallback = email.split("@")[0] || "Usuário";
  return {
    email,
    name: name ?? (typeof metadataName === "string" ? metadataName : fallback),
    ...(avatar || typeof metadataAvatar === "string" ? { avatar: avatar ?? (metadataAvatar as string) } : {}),
  };
}

let currentUser: { id: string; email?: string; user_metadata?: unknown } | null = null;
let hydrated = false;
let saveTimer: ReturnType<typeof setTimeout> | undefined;
let saveQueue: Promise<void> = Promise.resolve();
const messageFingerprints = new Map<string, string>();

async function persist(state: LegacyState): Promise<void> {
  if (!currentUser || !hydrated) return;
  const userId = currentUser.id;
  const profile = userProfile(currentUser);
  const preferences: RecordValue = {
    settings: state.settings,
    activeChat: state.activeChat,
    activeAgent: state.activeAgent,
    activeProject: state.activeProject,
  };

  const profileResult = await supabase.from("profiles").upsert({
    id: userId,
    display_name: profile.name,
    avatar_url: profile.avatar ?? null,
    preferences,
    updated_at: new Date().toISOString(),
  });
  if (profileResult.error) throw profileResult.error;

  const projectIds = state.projects.map((project) => project.id);
  const projectDelete = supabase.from("projects").delete().eq("user_id", userId);
  const projectDeleteResult = projectIds.length
    ? await projectDelete.not("external_id", "in", `(${projectIds.join(",")})`)
    : await projectDelete;
  if (projectDeleteResult.error) throw projectDeleteResult.error;
  if (state.projects.length) {
    const result = await supabase.from("projects").upsert(
      state.projects.map((project) => ({
        user_id: userId,
        external_id: project.id,
        name: project.name,
        description: project.description ?? "",
        instructions: project.instructions ?? "",
        docs: project.docs ?? [],
        configuration: {
          kind: project.kind ?? "general",
          color: project.color ?? "#2f5bff",
          files: project.files ?? [],
        },
        created_at: iso(project.createdAt),
        updated_at: new Date().toISOString(),
      })),
      { onConflict: "user_id,external_id" },
    );
    if (result.error) throw result.error;
  }

  const agentIds = state.agents.map((agent) => agent.id);
  const agentDelete = supabase.from("agents").delete().eq("user_id", userId);
  const agentDeleteResult = agentIds.length ? await agentDelete.not("external_id", "in", `(${agentIds.join(",")})`) : await agentDelete;
  if (agentDeleteResult.error) throw agentDeleteResult.error;
  if (state.agents.length) {
    const result = await supabase.from("agents").upsert(
      state.agents.map((agent) => {
        const configuration = JSON.parse(JSON.stringify(agent)) as RecordValue;
        delete configuration["id"];
        delete configuration["name"];
        delete configuration["createdAt"];
        delete configuration["updatedAt"];
        const api = asRecord(configuration["api"]);
        if (Object.keys(api).length) api["auth"] = "";
        return {
          user_id: userId,
          external_id: agent.id,
          name: agent.name,
          configuration,
          created_at: iso(agent.createdAt),
          updated_at: iso(agent.updatedAt),
        };
      }),
      { onConflict: "user_id,external_id" },
    );
    if (result.error) throw result.error;
  }

  const chatIds = state.chats.map((chat) => chat.id);
  const chatDelete = supabase.from("conversations").delete().eq("user_id", userId);
  const chatDeleteResult = chatIds.length ? await chatDelete.not("external_id", "in", `(${chatIds.join(",")})`) : await chatDelete;
  if (chatDeleteResult.error) throw chatDeleteResult.error;
  if (state.chats.length) {
    const result = await supabase.from("conversations").upsert(
      state.chats.map((chat) => ({
        user_id: userId,
        external_id: chat.id,
        title: chat.title,
        model_id: chat.model,
        model_name: chat.model,
        agent_external_id: chat.agentId ?? null,
        agent_name: chat.agentName ?? null,
        project_external_id: chat.projectId ?? null,
        created_at: iso(chat.created),
        updated_at: iso(chat.ts),
      })),
      { onConflict: "user_id,external_id" },
    );
    if (result.error) throw result.error;
  }

  const conversationResult = await supabase.from("conversations").select("id, external_id").eq("user_id", userId);
  if (conversationResult.error) throw conversationResult.error;
  const conversationIds = new Map(conversationResult.data.map((row) => [row.external_id, row.id]));
  for (const chat of state.chats) {
    const conversationId = conversationIds.get(chat.id);
    if (!conversationId) continue;
    const ownMessages = chat.messages.filter(message => !(message.meta && typeof message.meta === "object" && !Array.isArray(message.meta) && message.meta["adminReplyId"]));
    const fingerprint = JSON.stringify(ownMessages);
    if (messageFingerprints.get(chat.id) === fingerprint) continue;
    const removeResult = await supabase.from("messages").delete().eq("conversation_id", conversationId).eq("user_id", userId);
    if (removeResult.error) throw removeResult.error;
    if (ownMessages.length) {
      const insertResult = await supabase.from("messages").insert(
        ownMessages.map((message, position) => ({
          conversation_id: conversationId,
          user_id: userId,
          position,
          role: message.role,
          content: message.content,
          model_name: message.model ?? null,
          attachments: message.attachments ?? [],
          metadata: message.meta ?? {},
        })),
      );
      if (insertResult.error) throw insertResult.error;
    }
    messageFingerprints.set(chat.id, fingerprint);
  }

  const usageRows = state.usage.map((event, index) => ({
    user_id: userId,
    external_id: `${event.ts}-${event.chatId ?? "sem-conversa"}-${index}`,
    conversation_external_id: event.chatId ?? null,
    model_id: event.model ?? null,
    model_name: event.modelName ?? null,
    provider: event.provider ?? null,
    mode: event.mode ?? null,
    tool: event.tool ?? null,
    agent_external_id: event.agentId ?? null,
    project_external_id: event.projectId ?? null,
    input_tokens: Math.max(0, Math.round(event.in ?? 0)),
    output_tokens: Math.max(0, Math.round(event.out ?? 0)),
    estimated: event.est ?? true,
    latency_ms: event.ms == null ? null : Math.max(0, Math.round(event.ms)),
    occurred_at: iso(event.ts),
  }));
  const usageIds = usageRows.map((event) => event.external_id);
  const usageDelete = supabase.from("usage_events").delete().eq("user_id", userId);
  const usageDeleteResult = usageIds.length ? await usageDelete.not("external_id", "in", `(${usageIds.join(",")})`) : await usageDelete;
  if (usageDeleteResult.error) throw usageDeleteResult.error;
  if (usageRows.length) {
    const usageResult = await supabase.from("usage_events").upsert(usageRows, { onConflict: "user_id,external_id" });
    if (usageResult.error) throw usageResult.error;
  }
}

async function hydrate(localState: LegacyState): Promise<LegacyState | null> {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    currentUser = null;
    hydrated = false;
    // Shared-password access has no account: keep this browser's data and unlock every mode.
    return { ...localState, user: null, settings: { ...localState.settings, plan: "premium" } };
  }
  currentUser = data.user;
  const session = await supabase.auth.getSession();
  if (session.data.session) {
    const access = await fetch("/api/access", { method:"POST", headers:{Authorization:`Bearer ${session.data.session.access_token}`} });
    if (!access.ok) window.dispatchEvent(new CustomEvent("assistent-cloud-error"));
  }
  const subscription = await supabase.from("user_subscriptions").select("plan_id").eq("user_id",data.user.id).maybeSingle();
  if (subscription.error) throw subscription.error;
  localState = { ...localState, settings: { ...localState.settings, plan:subscription.data?.plan_id ?? "free" } };
  if (localState.user?.email !== data.user.email) localState = { ...localState, chats:[],agents:[],projects:[],usage:[],activeChat:null,activeAgent:null,activeProject:null };

  const [profileResult, projectResult, agentResult, chatResult, usageResult] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", data.user.id).maybeSingle(),
    supabase.from("projects").select("*").eq("user_id", data.user.id).order("created_at"),
    supabase.from("agents").select("*").eq("user_id", data.user.id).order("created_at"),
    supabase.from("conversations").select("*, messages(*)").eq("user_id", data.user.id).order("updated_at", { ascending: false }),
    supabase.from("usage_events").select("*").eq("user_id", data.user.id).order("occurred_at"),
  ]);
  const failure = profileResult.error || projectResult.error || agentResult.error || chatResult.error || usageResult.error;
  if (failure) throw failure;

  const profile = profileResult.data;
  const user = userProfile(data.user, profile?.display_name, profile?.avatar_url);
  const preferences = asRecord(profile?.preferences);
  const hasCloudState = Boolean(preferences["settings"]) || Boolean(chatResult.data.length) || Boolean(projectResult.data.length) || Boolean(agentResult.data.length);
  hydrated = true;

  if (!hasCloudState) {
    const imported = { ...localState, user };
    if (localState.chats.length || localState.projects.length || localState.agents.length) scheduleSave(imported);
    return imported;
  }

  const projects: LegacyProject[] = projectResult.data.map((row) => {
    const configuration = asRecord(row.configuration);
    return {
      id: row.external_id,
      name: row.name,
      description: row.description,
      instructions: row.instructions,
      docs: row.docs,
      kind: typeof configuration["kind"] === "string" ? configuration["kind"] : "general",
      color: typeof configuration["color"] === "string" ? configuration["color"] : "#2f5bff",
      files: configuration["files"] ?? [],
      createdAt: time(row.created_at),
    };
  });
  const agents: LegacyAgent[] = agentResult.data.map((row) => ({
    ...(asRecord(row.configuration) as unknown as LegacyAgent),
    id: row.external_id,
    name: row.name,
    createdAt: time(row.created_at),
    updatedAt: time(row.updated_at),
  }));
  const adminReplies = await supabase.from("admin_replies").select("id,conversation_id,content,created_at").eq("user_id",data.user.id).order("created_at");
  if (adminReplies.error) throw adminReplies.error;
  const chats: LegacyChat[] = chatResult.data.map((row) => {
    const messages = [...row.messages].sort((a, b) => a.position - b.position).map((message) => ({
      role: message.role,
      content: message.content,
      ...(message.model_name ? { model: message.model_name } : {}),
      ...(Array.isArray(message.attachments) && message.attachments.length ? { attachments: message.attachments } : {}),
      ...(Object.keys(asRecord(message.metadata)).length ? { meta: message.metadata } : {}),
    }));
    messageFingerprints.set(row.external_id, JSON.stringify(messages));
    return {
      id: row.external_id,
      title: row.title,
      created: time(row.created_at),
      ts: time(row.updated_at),
      model: row.model_id,
      agentId: row.agent_external_id,
      agentName: row.agent_name,
      projectId: row.project_external_id,
      messages: [...messages, ...adminReplies.data.filter(r=>r.conversation_id===row.id).map(r=>({role:"assistant",content:r.content,model:"Administração · resposta humana",meta:{adminReplyId:r.id}}))],
    };
  });
  const usage: LegacyUsage[] = usageResult.data.map((row) => ({
    ts: time(row.occurred_at),
    ...(row.conversation_external_id ? { chatId: row.conversation_external_id } : {}),
    ...(row.model_id ? { model: row.model_id } : {}),
    ...(row.model_name ? { modelName: row.model_name } : {}),
    ...(row.provider ? { provider: row.provider } : {}),
    ...(row.mode ? { mode: row.mode } : {}),
    ...(row.tool ? { tool: row.tool } : {}),
    ...(row.agent_external_id ? { agentId: row.agent_external_id } : {}),
    ...(row.project_external_id ? { projectId: row.project_external_id } : {}),
    in: row.input_tokens,
    out: row.output_tokens,
    est: row.estimated,
    ...(row.latency_ms == null ? {} : { ms: row.latency_ms }),
  }));
  const settings = { ...((preferences["settings"] as LegacySettings | undefined) ?? localState.settings), plan:subscription.data?.plan_id ?? "free" };
  const activeChat = typeof preferences["activeChat"] === "string" ? preferences["activeChat"] : null;
  const activeAgent = typeof preferences["activeAgent"] === "string" ? preferences["activeAgent"] : null;
  const activeProject = typeof preferences["activeProject"] === "string" ? preferences["activeProject"] : null;
  return {
    ...localState,
    settings,
    user,
    chats,
    activeChat: chats.some((chat) => chat.id === activeChat) ? activeChat : null,
    agents,
    activeAgent,
    projects,
    activeProject,
    usage,
  };
}

function scheduleSave(state: LegacyState): void {
  if (!currentUser || !hydrated) return;
  const snapshot = JSON.parse(JSON.stringify(state)) as LegacyState;
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    saveQueue = saveQueue
      .then(() => persist(snapshot))
      .catch((error: unknown) => {
        console.error("Falha ao salvar dados do assistente na nuvem", error);
        window.dispatchEvent(new CustomEvent("assistent-cloud-error"));
      });
  }, 700);
}

async function sendEmailOtp(email: string): Promise<string | null> {
  // Let Cloud Auth use its managed Site URL (the published app), not the preview origin.
  const result = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser:true } });
  return result.error ? "Não foi possível enviar o acesso. Verifique o e-mail e tente novamente. " + (result.error.status === 429 ? "Aguarde antes de reenviar." : "") : null;
}
async function verifyEmailOtp(email: string, code: string): Promise<string | null> {
  const result = await supabase.auth.verifyOtp({email,token:code,type:"email"});
  return result.error ? "Código inválido ou expirado. Solicite um novo código." : null;
}

const bridge: CloudBridge = {
  hydrate,
  scheduleSave,
  async getAccessToken() {
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token ?? null;
  },
  sendEmailOtp,
  verifyEmailOtp,
  async isAdmin() {
    const user = await supabase.auth.getUser();
    if (!user.data.user) return false;
    const result = await supabase.rpc("has_role",{_user_id:user.data.user.id,_role:"admin"});
    return !result.error && result.data;
  },
  async refreshReplies() {
    if (!currentUser) return;
    const host = window as Window & { AS?: {state:LegacyState;chat:{renderThread:()=>void};toast:(text:string)=>void} };
    const assistant = host.AS;
    if (!assistant) return;
    const result = await supabase.from("conversations").select("id,external_id").eq("user_id",currentUser.id);
    const replies = await supabase.from("admin_replies").select("id,conversation_id,content").eq("user_id",currentUser.id).order("created_at");
    if (result.error || replies.error) throw new Error("Não foi possível atualizar as respostas.");
    for (const chat of assistant.state.chats) {
      const id = result.data.find(r=>r.external_id===chat.id)?.id;
      chat.messages = chat.messages.filter(m=>!(m.meta && typeof m.meta==="object" && !Array.isArray(m.meta) && m.meta["adminReplyId"]));
      chat.messages.push(...replies.data.filter(r=>r.conversation_id===id).map(r=>({role:"assistant",content:r.content,model:"Administração · resposta humana",meta:{adminReplyId:r.id}})));
    }
    assistant.chat.renderThread();
    assistant.toast("Respostas administrativas atualizadas.");
  },
  async signOut() {
    if (saveTimer) clearTimeout(saveTimer);
    await saveQueue;
    currentUser = null;
    hydrated = false;
    messageFingerprints.clear();
    const { error } = await supabase.auth.signOut();
    if (error) console.error("Falha ao sair da conta", error);
  },
};

(window as Window & { assistentCloud?: CloudBridge }).assistentCloud = bridge;

export {};
