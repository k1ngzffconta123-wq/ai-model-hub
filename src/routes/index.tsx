import { createFileRoute } from "@tanstack/react-router";
import { LegacyAssistant } from "@/components/LegacyAssistant";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Firework — converse com IA" },
      { name: "description", content: "Escolha um modelo, converse, crie agentes e organize projetos com seu e-mail." },
      { property: "og:title", content: "Firework — converse com IA" },
      { property: "og:description", content: "Seu assistente com modelos de IA, agentes, projetos e histórico na nuvem." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return <LegacyAssistant />;
}
