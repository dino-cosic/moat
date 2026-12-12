import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { anthropic, FALLBACK_PARAMS } from "./anthropic";
import { EFFORT, MODEL } from "./config";
import { requestContext } from "./prompts";
import { search } from "./tavily";

// Pattern: Tavily gathers evidence -> Claude turns it into typed JSON for a UI (cards, tables, charts).
// Swap `ReportSchema` for whatever shape the challenge app needs.

export const ReportSchema = z.object({
  title: z.string(),
  summary: z.string().describe("2-3 sentence answer"),
  keyFindings: z.array(
    z.object({
      finding: z.string(),
      confidence: z.enum(["high", "medium", "low"]),
      sourceUrls: z.array(z.string()),
    }),
  ),
  openQuestions: z.array(z.string()),
});
export type Report = z.infer<typeof ReportSchema>;

export async function structuredReport(
  question: string,
): Promise<{ report: Report; credits: number }> {
  // One-shot retrieval (no agent loop): cheap and predictable. Basic depth = 1 credit.
  // Raise to searchDepth "advanced" / more results only if the challenge needs it.
  const { sources, credits } = await search({
    query: question,
    maxResults: 5,
    searchDepth: "basic",
  });

  const response = await anthropic().beta.messages.parse({
    ...FALLBACK_PARAMS,
    model: MODEL,
    max_tokens: 16000,
    output_config: {
      effort: EFFORT,
      format: betaZodOutputFormat(ReportSchema),
    },
    system: requestContext(),
    messages: [
      {
        role: "user",
        content: `Question: ${question}\n\nWeb results (JSON):\n${JSON.stringify(sources)}\n\nBuild the report only from these results.`,
      },
    ],
  });

  if (response.stop_reason === "refusal")
    throw new Error("The model declined this request.");
  if (!response.parsed_output)
    throw new Error(
      `No structured output (stop_reason: ${response.stop_reason})`,
    );
  return { report: response.parsed_output, credits };
}
