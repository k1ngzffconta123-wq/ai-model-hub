import { createFileRoute, useRouter } from "@tanstack/react-router";
import type { ErrorComponentProps } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import type { FormEvent } from "react";
import { LegacyAssistant } from "@/components/LegacyAssistant";
import { getGateStatus, unlockSite } from "@/lib/gate.functions";

export const Route = createFileRoute("/")({
  loader: () => getGateStatus(),
  head: () => ({
    meta: [
      { title: "Firework — converse com IA" },
      { name: "description", content: "Escolha um modelo, converse, crie agentes e organize projetos." },
      { property: "og:title", content: "Firework — converse com IA" },
      { property: "og:description", content: "Seu assistente com modelos de IA, agentes e projetos." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  errorComponent: GateError,
  notFoundComponent: () => <main className="fw-gate"><p>Página não encontrada.</p></main>,
  component: Index,
});

function GateError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <main className="fw-gate">
      <div className="fw-gate__card">
        <h1>Firework</h1>
        <p role="alert">Não foi possível abrir o Firework agora.</p>
        <button type="button" onClick={() => { void router.invalidate().then(reset); }}>Tentar de novo</button>
      </div>
    </main>
  );
}

function Index() {
  const { unlocked } = Route.useLoaderData();
  return unlocked ? <LegacyAssistant /> : <Unlock />;
}

function Unlock() {
  const unlock = useServerFn(unlockSite);
  const [error, setError] = useState("");
  const [working, setWorking] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const password = String(new FormData(event.currentTarget).get("password") ?? "");
    setWorking(true);
    setError("");
    try {
      const result = await unlock({ data: { password } });
      // The imported assistant boots once per page load, so open it with a fresh load.
      if (result.ok) window.location.reload();
      else setError(result.message);
    } catch {
      setError("Não foi possível verificar a senha. Tente de novo.");
    } finally {
      setWorking(false);
    }
  }

  return (
    <main className="fw-gate">
      <form className="fw-gate__card" onSubmit={onSubmit}>
        <h1>Firework</h1>
        <label htmlFor="fw-password">Senha de acesso</label>
        <input id="fw-password" name="password" type="password" autoComplete="current-password" required autoFocus />
        {error && <p role="alert">{error}</p>}
        <button type="submit" disabled={working}>{working ? "Verificando…" : "Entrar"}</button>
      </form>
    </main>
  );
}
