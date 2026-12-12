// Wire format between /api/agent and the browser: newline-delimited JSON, one AgentEvent per line.
// Shared by server and client, so keep it free of server-only imports.

export type Source = {
  url: string;
  title?: string;
  snippet?: string;
  publishedDate?: string;
  score?: number;
};

export type AgentEvent =
  | { type: "text"; delta: string }
  | { type: "thinking"; delta: string }
  // A model turn finished: everything streamed so far is final.
  | { type: "checkpoint" }
  // A model turn is being retried: drop text/thinking streamed since the last checkpoint.
  | { type: "rollback" }
  | { type: "tool_start"; id: string; name: string; input: unknown }
  | {
      type: "tool_end";
      id: string;
      name: string;
      ok: boolean;
      summary: string;
      sources?: Source[];
    }
  | {
      type: "usage";
      inputTokens: number;
      outputTokens: number;
      tavilyCredits: number;
    }
  | { type: "done"; stopReason: string | null }
  | { type: "error"; message: string };

// Request limits for /api/agent, shared so the client can trim history to fit before sending.
export const MAX_MESSAGES = 40;
export const MAX_MESSAGE_CHARS = 20000;

// Simple chat history the UI keeps and sends back each turn.
export type ChatMessage = { role: "user" | "assistant"; content: string };
