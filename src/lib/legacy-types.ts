import type { Json } from "@/integrations/supabase/types";

export type LegacySettings = Record<string, Json | undefined>;

export type LegacyUser = {
  email: string;
  name: string;
  avatar?: string;
};

export type LegacyMessage = {
  role: string;
  content: string;
  model?: string;
  attachments?: Json;
  meta?: Json;
};

export type LegacyChat = {
  id: string;
  title: string;
  created: number;
  ts: number;
  model: string;
  agentId?: string | null;
  agentName?: string | null;
  projectId?: string | null;
  messages: LegacyMessage[];
};

export type LegacyProject = {
  id: string;
  name: string;
  description?: string;
  instructions?: string;
  docs?: Json;
  kind?: string;
  color?: string;
  files?: Json;
  createdAt?: number;
};

export type LegacyAgent = {
  id: string;
  name: string;
  createdAt?: number;
  updatedAt?: number;
};

export type LegacyUsage = {
  ts: number;
  chatId?: string;
  model?: string;
  modelName?: string;
  provider?: string;
  mode?: string;
  tool?: string;
  agentId?: string;
  projectId?: string;
  in?: number;
  out?: number;
  est?: boolean;
  ms?: number;
};

export type LegacyState = {
  settings: LegacySettings;
  user: LegacyUser | null;
  chats: LegacyChat[];
  activeChat: string | null;
  agents: LegacyAgent[];
  activeAgent: string | null;
  projects: LegacyProject[];
  activeProject: string | null;
  usage: LegacyUsage[];
};

export type CloudBridge = {
  hydrate: (localState: LegacyState) => Promise<LegacyState | null>;
  scheduleSave: (state: LegacyState) => void;
  getAccessToken: () => Promise<string | null>;
  sendEmailOtp: (email: string) => Promise<string | null>;
  verifyEmailOtp: (email: string, code: string) => Promise<string | null>;
  refreshReplies: () => Promise<void>;
  isAdmin: () => Promise<boolean>;
  signOut: () => Promise<void>;
};
