import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

type Row = Record<string, unknown>;
type Panel = { rows: Row[]; count: number; instructions?: string; replies?: Row[] };
const tabs = [["users","Usuários"],["chats","Chats"],["agents","Agentes"],["logins","Acessos por IP"],["usage","Modelos e tokens"],["audit","Auditoria"]];
const text = (row: Row, key: string) => String(row[key] ?? "—");
const date = (row:Row) => new Date(text(row,"created_at")).toLocaleString("pt-BR");
export const Route = createFileRoute("/admin")({
  validateSearch: z.object({scope:z.string().optional(),page:z.number().optional(),target:z.string().optional()}),
  head: () => ({meta:[{title:"Administração — Firework"},{name:"description",content:"Administração de usuários, chats, planos e instruções do Firework."},{property:"og:title",content:"Administração — Firework"},{property:"og:description",content:"Painel de administração do Firework."},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary"},{name:"robots",content:"noindex,nofollow"}]}),
  component: Admin,
});
function Admin() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [panel,setPanel] = useState<Panel|null>(null);
  const [loading,setLoading] = useState(false);
  const [error,setError] = useState("");
  const [notice,setNotice] = useState("");
  const [instructions,setInstructions] = useState("");
  const [reply,setReply] = useState("");
  const scope = search.scope ?? "users";
  const page = Math.max(0,Math.floor(search.page ?? 0));
  async function api(params: {scope?:string | undefined;page?:number | undefined;target?:string | undefined}, body?:unknown) {
    const session = await supabase.auth.getSession();
    if (!session.data.session) throw new Error("Entre com seu e-mail no Firework antes de abrir o painel.");
    const query = new URLSearchParams({scope:params.scope??"users",page:String(params.page??0),...(params.target?{target:params.target}:{})});
    const res = await fetch(`/api/admin?${query}`,{method:body?"POST":"GET",headers:{Authorization:`Bearer ${session.data.session.access_token}`,"Content-Type":"application/json"},...(body?{body:JSON.stringify(body)}:{})});
    const data = await res.json() as Panel & {error?:string};
    if(!res.ok) throw new Error(data.error ?? "Não foi possível concluir a operação.");
    return data;
  }
  async function load(params: {scope?:string | undefined;page?:number | undefined;target?:string | undefined}=search) {
    setLoading(true);setError("");setPanel(null);
    try { const result = await api(params);setPanel(result); if(result.instructions!==undefined) setInstructions(result.instructions);await navigate({to:"/admin",search:params}); }
    catch(e){setError(e instanceof Error?e.message:"Falha ao carregar o painel.");}
    finally{setLoading(false);}
  }
  async function save(body:unknown) {
    setLoading(true);setError("");setNotice("");
    try {await api(search,body);setNotice("Alteração salva e registrada na auditoria.");setReply("");const result=await api(search);setPanel(result);}
    catch(e){setError(e instanceof Error?e.message:"Falha ao salvar.");}
    finally{setLoading(false);}
  }
  return <main className="fw-admin">
    <header className="fw-admin-header"><Link to="/">← Voltar ao Firework</Link><span>ACESSO RESTRITO</span></header>
    <div className="fw-admin-title"><div><p>FIREWORK / CONTROLE</p><h1>Painel administrativo</h1><p>Usuários, conversas e atividade em um só lugar.</p></div><Button disabled={loading} onClick={()=>void load()}>Carregar painel</Button></div>
    <p className="fw-admin-disclosure">Somente administradores autorizados. Respostas enviadas aqui aparecem como <strong>Administração · resposta humana</strong>, nunca como IA.</p>
    <nav aria-label="Seções administrativas" className="fw-admin-tabs">{tabs.map(([id,label])=><Button key={id} variant={scope===id?"default":"outline"} disabled={loading} onClick={()=>void load({scope:id??"users",page:0})}>{label}</Button>)}</nav>
    {loading && <p role="status">Carregando…</p>}{error && <p role="alert" className="fw-admin-error">{error}</p>}{notice && <p role="status">{notice}</p>}
    {!panel && !loading && !error && <section className="fw-admin-empty"><h2>Abra o painel com sua conta autorizada</h2><p>Entre pelo e-mail e clique em Carregar painel. Nenhum dado é exibido antes da verificação de acesso.</p><Link to="/">Entrar no Firework</Link></section>}
    {panel && <>
      <div className="fw-admin-section"><h2>{scope==="messages"?"Histórico da conversa":tabs.find(t=>t[0]===scope)?.[1]}</h2><span>{panel.count} registros {search.target && "· filtro por usuário ou conversa"}</span>{search.target&&<Button variant="outline" disabled={loading} onClick={()=>void load({scope:scope==="messages"?"chats":scope,page:0})}>Remover filtro</Button>}</div>
      {scope==="users" && <section className="fw-admin-instructions"><h2>Instruções globais</h2><p>Aplicadas pelo Firework a todas as novas solicitações de IA, inclusive de agentes.</p><textarea aria-label="Instruções globais" value={instructions} maxLength={20000} onChange={e=>setInstructions(e.target.value)} rows={4}/><Button disabled={loading} onClick={()=>void save({action:"instructions",value:instructions})}>Salvar instruções globais</Button></section>}
      <div className="fw-admin-grid">{panel.rows.map(row=><article key={text(row,"id")} className="fw-admin-card">
        {scope==="users" ? <><h3>{text(row,"display_name")}</h3><p>{text(row,"email")}</p><p>Plano: <strong>{({free:"Gratuito",plus:"Plus",premium:"Premium"} as Record<string,string>)[text(row,"plan")] ?? text(row,"plan")}</strong></p><div className="fw-admin-metrics">{Object.entries((row["usage"] ?? {}) as Row).filter(([key])=>key!=="user_id").map(([key,value])=><span key={key}>{key==="requests"?"Solicitações":key==="input_tokens"?"Tokens de entrada":"Tokens de saída"}<strong>{String(value)}</strong></span>)}</div><div className="fw-admin-actions">{[["free","Gratuito"],["plus","Plus"],["premium","Premium"]].map(([id,label])=><Button key={id} variant="outline" disabled={loading} onClick={()=>void save({action:"plan",target:row["id"],value:id})}>Dar {label}</Button>)}</div><div className="fw-admin-actions">{tabs.filter(t=>["chats","agents","logins","usage"].includes(t[0]??"")).map(([id,label])=><Button variant="ghost" key={id} disabled={loading} onClick={()=>void load({scope:id??"chats",page:0,target:text(row,"id")})}>{label}</Button>)}</div></>
        : scope==="chats" ? <><h3>{text(row,"title")}</h3><p>Modelo: {text(row,"model_name")}</p><p>Usuário: {text(row,"user_id")}</p><small>{date(row)}</small><Button disabled={loading} onClick={()=>void load({scope:"messages",target:text(row,"id"),page:0})}>Abrir chat</Button></>
        : scope==="agents" ? <><h3>{text(row,"name")}</h3><p>Usuário: {text(row,"user_id")}</p><details><summary>Ver instruções e configuração</summary><pre>{JSON.stringify(row["configuration"],null,2)}</pre></details></>
        : scope==="logins" ? <><h3>IP: {row["ip_address"]?text(row,"ip_address"):"Não informado pelo servidor"}</h3><p>Usuário: {text(row,"user_id")}</p><p>{date(row)}</p><small>{text(row,"user_agent")}</small></>
        : scope==="usage" ? <><h3>{text(row,"selected_model")}</h3><p>Modelo real: {text(row,"provider_model")}</p><p>Usuário: {text(row,"user_id")}</p><p>Entrada: {text(row,"input_tokens")} tokens · Saída: {text(row,"output_tokens")} tokens</p><small>{date(row)}</small></>
        : scope==="messages" ? <><h3>{text(row,"role")==="user"?"Usuário":"IA"} · {text(row,"model_name")}</h3><p className="fw-admin-message">{text(row,"content")}</p></>
        : <><h3>{text(row,"action")}</h3><p>Autor: {text(row,"actor_id")}</p><small>{date(row)}</small><pre>{JSON.stringify(row["details"],null,2)}</pre></>}
      </article>)}</div>
      {panel.rows.length===0&&<p>Nenhum registro nesta página.</p>}
      {scope==="messages" && <section className="fw-admin-instructions"><h2>Respostas da administração</h2>{panel.replies?.map(r=><article className="fw-admin-card" key={text(r,"id")}><strong>Administração · resposta humana</strong><p className="fw-admin-message">{text(r,"content")}</p></article>)}<p>O usuário pode clicar em Atualizar respostas ou recarregar para ver sua mensagem.</p><textarea aria-label="Resposta administrativa" value={reply} onChange={e=>setReply(e.target.value)} rows={4} maxLength={20000} placeholder="Escreva uma resposta identificada…"/><Button disabled={loading||!reply.trim()} onClick={()=>void save({action:"reply",target:search.target,value:reply})}>Enviar como administração</Button></section>}
      <footer className="fw-admin-pages"><Button variant="outline" disabled={loading||page===0} onClick={()=>void load({...search,page:page-1})}>Página anterior</Button><span>Página {page+1}</span><Button variant="outline" disabled={loading||(page+1)*25>=panel.count} onClick={()=>void load({...search,page:page+1})}>Próxima página</Button></footer>
    </>}
  </main>;
}
