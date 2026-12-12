// npm run smoke  ->  verifies both API keys work (1 Tavily credit + one tiny Claude call).
import { config } from "dotenv";
config({ path: ".env.local" });
config();

const { anthropic } = await import("../src/lib/anthropic");
const { MODEL } = await import("../src/lib/config");
const { search } = await import("../src/lib/tavily");

let ok = true;
try {
  const { sources, credits } = await search({
    query: "Anthropic Claude latest news",
    maxResults: 3,
  });
  console.log(
    `✅ Tavily: ${sources.length} results (${credits} credit) e.g. ${sources[0]?.url}`,
  );
} catch (e) {
  ok = false;
  console.error("❌ Tavily:", e instanceof Error ? e.message : e);
}
try {
  const res = await anthropic().messages.create({
    model: MODEL,
    max_tokens: 200,
    output_config: { effort: "low" },
    messages: [{ role: "user", content: "Reply with exactly: pong" }],
  });
  const text = res.content.find((b) => b.type === "text");
  console.log(
    `✅ Claude (${res.model}): ${text?.type === "text" ? text.text : res.stop_reason}`,
  );
} catch (e) {
  ok = false;
  console.error("❌ Claude:", e instanceof Error ? e.message : e);
}
process.exit(ok ? 0 : 1);
