import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import type { CloudBridge, LegacyState } from "@/lib/legacy-types";
import { lockSite } from "@/lib/gate.functions";

const scripts = [
  "models.js",
  "../config.js",
  "core.js",
  "store.js",
  "picker.js",
  "rag.js",
  "templates.js",
  "chat.js",
  "reasoning.js",
  "sidebar.js",
  "pages.js",
  "library.js",
  "analytics.js",
  "pricing.js",
  "settings.js",
  "agents.js",
  "projects.js",
];

type LegacyWindow = Window & {
  __assistentStarted?: boolean;
  assistentCloud?: CloudBridge;
  AS?: { state: LegacyState; toast: (message: string) => void };
};

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.async = false;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Não foi possível carregar ${src}`));
    document.body.append(script);
  });
}

export function LegacyAssistant() {
  const host = useRef<HTMLDivElement>(null);
  const [admin, setAdmin] = useState(false);
  const [signedIn,setSignedIn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const legacyWindow = window as LegacyWindow;
    let cancelled = false;
    if (legacyWindow.__assistentStarted) return;
    legacyWindow.__assistentStarted = true;

    async function start() {
      if (!host.current) return;
      await import("@/lib/cloud-bridge");
      const response = await fetch("/legacy/body.html");
      if (!response.ok) throw new Error("Não foi possível carregar a interface do assistente.");
      host.current.innerHTML = await response.text();
      for (const script of scripts) {
        await loadScript(script.startsWith("..") ? "/legacy/config.js" : `/legacy/assets/${script}`);
      }
      const cloud = legacyWindow.assistentCloud;
      const assistant = legacyWindow.AS;
      if (cloud && assistant) {
        const cloudState = await cloud.hydrate(assistant.state);
        if (cloudState) assistant.state = cloudState;
        setSignedIn(Boolean(cloudState?.user));
        setAdmin(await cloud.isAdmin());
      }
      if (cancelled) return;
      await loadScript("/legacy/assets/app.js");
      host.current?.setAttribute("data-assistent-ready", "true");
    }

    start().catch((reason: unknown) => {
      console.error(reason);
      if (!cancelled) setError(reason instanceof Error ? reason.message : "Falha ao iniciar o assistente.");
    });
    const onCloudError = () => legacyWindow.AS?.toast("Não foi possível sincronizar agora. Seus dados locais foram preservados; tente novamente.");
    window.addEventListener("assistent-cloud-error", onCloudError);
    const onLocked = () => window.location.reload();
    const onLock = () => { void lockSite().finally(onLocked); };
    window.addEventListener("firework-locked", onLocked);
    window.addEventListener("firework-lock", onLock);
    return () => {
      window.removeEventListener("firework-locked", onLocked);
      window.removeEventListener("firework-lock", onLock);
      cancelled = true;
      window.removeEventListener("assistent-cloud-error", onCloudError);
    };
  }, []);

  return (
    <>
    {signedIn && <div className="firework-tools">{admin && <Link to="/admin">Painel administrativo</Link>}<button onClick={() => { void (window as LegacyWindow).assistentCloud?.refreshReplies().catch(() => (window as LegacyWindow).AS?.toast("Não foi possível atualizar as respostas.")); }}>Atualizar respostas</button></div>}
    <div ref={host} className="legacy-host" data-testid="assistent-app">
      <div className="legacy-loading" role="status">{error ?? "Carregando Firework…"}</div>
    </div>
    </>
  );
}
