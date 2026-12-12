// npm run ask -- "your question"  ->  runs the full agent in the terminal (no UI). Fast for prompt iteration.
import { config } from "dotenv";
config({ path: ".env.local" });
config();

const { runAgent } = await import("../src/lib/agent");
const question =
  process.argv.slice(2).join(" ") || "What are today's top tech headlines?";

try {
  await runAgent({
    messages: [{ role: "user", content: question }],
    emit: (e) => {
      if (e.type === "text") process.stdout.write(e.delta);
      else if (e.type === "tool_start")
        console.error(`\n\x1b[2m→ ${e.name} ${JSON.stringify(e.input)}\x1b[0m`);
      else if (e.type === "tool_end")
        console.error(`\x1b[2m  ${e.ok ? "✓" : "✗"} ${e.summary}\x1b[0m`);
      else if (e.type === "usage")
        console.error(
          `\n\x1b[2m[${e.inputTokens} in / ${e.outputTokens} out / ${e.tavilyCredits} Tavily credits]\x1b[0m`,
        );
      else if (e.type === "error") console.error(`\nERROR: ${e.message}`);
    },
  });
} catch (err) {
  console.error(`\nERROR: ${err instanceof Error ? err.message : err}`);
  process.exit(1);
}
