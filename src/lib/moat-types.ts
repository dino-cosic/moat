import { z } from "zod";

// Client-safe Moat types: intake, result schema and the NDJSON wire events.
// Imports only zod: never import server code (anthropic, tavily, fs) here.

export const IntakeSchema = z
  .object({
    stage: z.enum(["running", "planning"]),
    business: z.string().trim().max(80).optional(), // required by the form when running
    category: z.string().trim().min(2).max(60),
    location: z.string().trim().min(3).max(100), // "Andersonville, Chicago"
    goal: z.string().trim().min(3).max(200),
    competitors: z.string().trim().max(300).optional(), // comma-separated
    hours: z.string().trim().max(100).optional(), // running only
  })
  .refine((i) => i.stage === "planning" || !!i.business?.trim(), {
    message: "Please tell us the name of your business.",
    path: ["business"],
  });
export type Intake = z.infer<typeof IntakeSchema>;

// Output of the Compose call. Keep it free of min/max/format constraints: the structured-output
// schema subset is narrow, and the counts are enforced by the prompt and by verify in code.
const Url = z
  .string()
  .describe("A URL copied exactly from the provided results");
const Day = z.string().describe("YYYY-MM-DD");

export const AREA_TYPES = [
  "office",
  "school",
  "family",
  "students",
  "tourist",
  "nightlife",
  "shopping",
] as const;
export const COMPETITOR_KINDS = ["chain", "big_player", "local"] as const;

export const MoatResultSchema = z.object({
  first_move: z.object({
    date: Day.describe("YYYY-MM-DD within the next 7 days"),
    action: z
      .string()
      .describe(
        "One concrete action, free or cheap, under an hour, naming a real local place or event",
      ),
  }),
  area: z.object({
    summary: z
      .string()
      .describe("1-2 plain sentences on who is around and when"),
    types: z.array(
      z.object({
        type: z.enum(AREA_TYPES),
        signal: z
          .string()
          .describe(
            "The named place that shows it (office tower, school, park, university)",
          ),
        url: Url,
      }),
    ),
    busy_times: z
      .array(
        z.object({
          when: z.string().describe('e.g. "Weekday mornings 7-10"'),
          who: z.string().describe('e.g. "office workers"'),
        }),
      )
      .describe("2 to 4 entries, a best read from what is around"),
    hours_tip: z
      .object({
        suggestion: z.string(),
        why: z.string(),
        vs_current: z
          .string()
          .describe(
            "Gentle note vs the owner's hours; empty string if no hours given",
          ),
      })
      .nullable()
      .describe("Only when the area clearly points one way; otherwise null"),
  }),
  battle_cards: z
    .array(
      z.object({
        competitor: z.string(),
        kind: z.enum(COMPETITOR_KINDS),
        why_this_kind: z.string(),
        weakness: z.string(),
        evidence: z.array(
          z.object({
            snippet: z.string().describe("Short quoted fragment or paraphrase"),
            url: Url,
          }),
        ),
        evidence_strength: z.enum(["strong", "thin"]),
        how_you_win: z.string(),
        distance_hint: z
          .string()
          .describe(
            'e.g. "on Clark St"; empty string if the sources do not show it',
          ),
      }),
    )
    .describe("Up to 8; chains and big players first"),
  offer: z.object({
    headline: z.string(),
    description: z.string(),
    why_it_works: z.string().describe("One sentence"),
    ally: z
      .object({ name: z.string(), idea: z.string(), url: Url })
      .nullable()
      .describe("A nearby non-competing independent shop, or null"),
    based_on: z.array(Url),
  }),
  calendar: z
    .array(
      z.object({
        date: Day.describe(
          "YYYY-MM-DD between today and today+30, as stated by the source",
        ),
        hook: z.string(),
        type: z.enum(["opportunity", "threat"]),
        action: z.string(),
        copy: z
          .string()
          .describe(
            "Ready-to-post text in the owner's voice; at most two hashtags",
          ),
        source_url: Url,
      }),
    )
    .describe("4 to 6 entries, at least one threat"),
});
export type MoatResult = z.infer<typeof MoatResultSchema>;
export type BattleCard = MoatResult["battle_cards"][number];
export type CalendarEntry = MoatResult["calendar"][number];

// Startup paperwork guide (POST /api/startup): what to set up on paper before opening.
export const STARTUP_GROUPS = [
  "form",
  "license",
  "tax",
  "insurance",
  "hiring",
  "space",
] as const;

export const StartupGuideSchema = z.object({
  summary: z
    .string()
    .describe(
      "1-2 plain sentences: what it takes to open this kind of shop here",
    ),
  steps: z
    .array(
      z.object({
        group: z.enum(STARTUP_GROUPS),
        title: z
          .string()
          .describe("Short action, e.g. 'Get your city business license'"),
        what_to_do: z.string().describe("1-2 plain sentences"),
        who: z
          .string()
          .describe(
            "The office or agency that handles it; empty string if the sources do not say",
          ),
        cost_hint: z
          .string()
          .describe(
            "Fee or time only if a source states it; otherwise an empty string",
          ),
        url: Url,
      }),
    )
    .describe("6 to 12 steps in the order to do them"),
  ask_a_pro: z
    .array(z.string())
    .describe("2 to 4 questions worth asking a lawyer or accountant"),
});
export type StartupGuide = z.infer<typeof StartupGuideSchema>;
export type StartupStep = StartupGuide["steps"][number];

export type MoatStage = "plan" | "search" | "extract" | "compose" | "verify";

export type MoatEvent =
  | { type: "step"; stage: MoatStage; message: string } // human words, shown in the UI
  | { type: "search"; done: number; total: number; found: number }
  | { type: "done"; result: MoatResult; cached: boolean; notes: string[] }
  | { type: "error"; message: string }; // plain words, says what to do
