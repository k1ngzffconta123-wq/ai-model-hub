import { z } from "zod";

export const PROVIDER_MODEL = "deepseek-v4.1-flash-free";

const messageSchema = z.object({
  role: z.enum(["user", "assistant", "system"]),
  content: z.string().max(200_000),
});

const attachmentSchema = z.object({
  name: z.string().max(300),
  type: z.string().max(200).optional(),
  text: z.string().max(200_000).optional(),
  note: z.string().max(500).optional(),
  dataUrl: z.string().max(5_000_000).optional(),
}).passthrough();

export const chatRequestSchema = z.object({
  model: z.string().max(300),
  mode: z.enum(["fast", "build", "auto", "expert", "heavy"]).default("fast"),
  modelName: z.string().max(300).optional(),
  system: z.string().max(200_000).default(""),
  messages: z.array(messageSchema).min(1).max(100),
  temperature: z.number().min(0).max(2).optional(),
  language: z.string().max(40).optional(),
  attachments: z.array(attachmentSchema).max(12).optional(),
}).passthrough();

export type ChatRequest = z.infer<typeof chatRequestSchema>;

export function buildProviderPayload(input: ChatRequest) {
  const attachmentContext = (input.attachments ?? []).map((attachment) => {
    if (attachment.text) return `Arquivo ${attachment.name}:\n${attachment.text}`;
    return `Anexo ${attachment.name}: ${attachment.note ?? "conteúdo binário não enviado ao modelo de texto"}`;
  });
  const system = [input.system, ...attachmentContext].filter(Boolean).join("\n\n");
  const messages = [
    ...(system ? [{ role: "system" as const, content: system }] : []),
    ...input.messages,
  ];
  return {
    model: PROVIDER_MODEL,
    messages,
    stream: false,
    ...(input.temperature === undefined ? {} : { temperature: input.temperature }),
  };
}
