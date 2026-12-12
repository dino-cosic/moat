---
description: Add a new Claude tool (Tavily-backed or any API) to the agent
---

Add a tool to `src/lib/tools.ts` following the existing pattern (`betaZodTool`, `wrap(...)` for trace events and
credit counting, compact JSON result, `eager_input_streaming: true`). Tool: $ARGUMENTS

Write a description that says when to use it and when not to. Add a label for it in `src/components/AgentTrace.tsx`.
Mention it in `SYSTEM_PROMPT` if Claude needs guidance. Run `npm run check` and one `npm run ask` that exercises it.
